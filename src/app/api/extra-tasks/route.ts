import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

const uploadDir = join(process.cwd(), 'public', 'uploads');

async function ensureUploadDir() {
  if (!existsSync(uploadDir)) {
    await mkdir(uploadDir, { recursive: true });
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const tasks = await prisma.extraTask.findMany({
      where: { userId },
      include: { attachments: true },
      orderBy: { date: 'desc' },
    });

    return NextResponse.json(tasks);
  } catch (error) {
    console.error('Error fetching extra tasks:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const formData = await request.formData();

    const name = formData.get('name') as string;
    const date = formData.get('date') as string;
    const place = formData.get('place') as string;
    const organizer = formData.get('organizer') as string;
    const result = formData.get('result') as string;
    const files = formData.getAll('files') as File[];

    await ensureUploadDir();

    const task = await prisma.extraTask.create({
      data: {
        userId,
        name,
        date: new Date(date),
        place,
        organizer,
        result: result || null,
      },
    });

    // Handle file uploads (max 2)
    const uploadedFiles = files.slice(0, 2);
    for (const file of uploadedFiles) {
      if (file.size > 0) {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const filename = `${Date.now()}-${file.name}`;
        const filepath = join(uploadDir, filename);

        await writeFile(filepath, buffer);

        await prisma.attachment.create({
          data: {
            path: `/uploads/${filename}`,
            mime: file.type,
            extraTaskId: task.id,
          },
        });
      }
    }

    const updated = await prisma.extraTask.findUnique({
      where: { id: task.id },
      include: { attachments: true },
    });

    return NextResponse.json(updated, { status: 201 });
  } catch (error) {
    console.error('Error creating extra task:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

