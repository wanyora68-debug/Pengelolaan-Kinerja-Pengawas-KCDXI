import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { writeFile, mkdir, unlink } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

const uploadDir = join(process.cwd(), 'public', 'uploads');

async function ensureUploadDir() {
  if (!existsSync(uploadDir)) {
    await mkdir(uploadDir, { recursive: true });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const { id } = await params;
    const formData = await request.formData();

    const task = await prisma.extraTask.findFirst({
      where: { id, userId },
      include: { attachments: true },
    });

    if (!task) {
      return NextResponse.json({ error: 'Extra task not found' }, { status: 404 });
    }

    const name = formData.get('name') as string;
    const date = formData.get('date') as string;
    const place = formData.get('place') as string;
    const organizer = formData.get('organizer') as string;
    const result = formData.get('result') as string;
    const files = formData.getAll('files') as File[];

    await ensureUploadDir();

    // Delete old attachments if new files are uploaded
    if (files.length > 0 && files[0].size > 0) {
      for (const attachment of task.attachments) {
        const filepath = join(process.cwd(), 'public', attachment.path);
        if (existsSync(filepath)) {
          await unlink(filepath);
        }
        await prisma.attachment.delete({ where: { id: attachment.id } });
      }
    }

    const updated = await prisma.extraTask.update({
      where: { id },
      data: {
        name,
        date: new Date(date),
        place,
        organizer,
        result: result || null,
      },
    });

    // Handle new file uploads (max 2)
    const uploadedFiles = files.filter(f => f.size > 0).slice(0, 2);
    for (const file of uploadedFiles) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const filename = `${Date.now()}-${file.name}`;
      const filepath = join(uploadDir, filename);

      await writeFile(filepath, buffer);

      await prisma.attachment.create({
        data: {
          path: `/uploads/${filename}`,
          mime: file.type,
          extraTaskId: updated.id,
        },
      });
    }

    const final = await prisma.extraTask.findUnique({
      where: { id },
      include: { attachments: true },
    });

    return NextResponse.json(final);
  } catch (error) {
    console.error('Error updating extra task:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const { id } = await params;
    const task = await prisma.extraTask.findFirst({
      where: { id, userId },
      include: { attachments: true },
    });

    if (!task) {
      return NextResponse.json({ error: 'Extra task not found' }, { status: 404 });
    }

    // Delete attachments
    for (const attachment of task.attachments) {
      const filepath = join(process.cwd(), 'public', attachment.path);
      if (existsSync(filepath)) {
        await unlink(filepath);
      }
    }

    await prisma.extraTask.delete({ where: { id } });

    return NextResponse.json({ message: 'Extra task deleted' });
  } catch (error) {
    console.error('Error deleting extra task:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

