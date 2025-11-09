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
    const supervisions = await prisma.supervision.findMany({
      where: { userId },
      include: {
        school: true,
        attachments: true,
      },
      orderBy: { date: 'desc' },
    });

    return NextResponse.json(supervisions);
  } catch (error) {
    console.error('Error fetching supervisions:', error);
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

    const type = formData.get('type') as 'AKADEMIK' | 'MANAJERIAL';
    const date = formData.get('date') as string;
    const notes = formData.get('notes') as string;
    const schoolId = formData.get('schoolId') as string;
    const files = formData.getAll('files') as File[];

    await ensureUploadDir();

    const supervision = await prisma.supervision.create({
      data: {
        userId,
        schoolId,
        type,
        date: new Date(date),
        notes: notes || null,
      },
      include: {
        school: true,
        attachments: true,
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
            supervisionId: supervision.id,
          },
        });
      }
    }

    const updated = await prisma.supervision.findUnique({
      where: { id: supervision.id },
      include: {
        school: true,
        attachments: true,
      },
    });

    return NextResponse.json(updated, { status: 201 });
  } catch (error) {
    console.error('Error creating supervision:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

