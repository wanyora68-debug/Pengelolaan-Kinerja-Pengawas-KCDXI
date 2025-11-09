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

export async function GET(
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
    const task = await prisma.task.findFirst({
      where: { id, userId },
      include: { attachments: true },
    });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    return NextResponse.json(task);
  } catch (error) {
    console.error('Error fetching task:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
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
    const contentType = request.headers.get('content-type');

    if (contentType?.includes('application/json')) {
      // Simple update (e.g., toggle done)
      const body = await request.json();
      const task = await prisma.task.findFirst({
        where: { id, userId },
      });

      if (!task) {
        return NextResponse.json({ error: 'Task not found' }, { status: 404 });
      }

      const updated = await prisma.task.update({
        where: { id },
        data: body,
      });

      return NextResponse.json(updated);
    } else {
      // Form data update
      const formData = await request.formData();
      const task = await prisma.task.findFirst({
        where: { id, userId },
        include: { attachments: true },
      });

      if (!task) {
        return NextResponse.json({ error: 'Task not found' }, { status: 404 });
      }

      const title = formData.get('title') as string;
      const description = formData.get('description') as string;
      const category = formData.get('category') as 'PERENCANAAN' | 'PENDAMPINGAN' | 'PELAPORAN';
      const date = formData.get('date') as string;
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

      const updated = await prisma.task.update({
        where: { id },
        data: {
          title,
          description: description || null,
          category,
          date: new Date(date),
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
            taskId: updated.id,
          },
        });
      }

      return NextResponse.json(updated);
    }
  } catch (error) {
    console.error('Error updating task:', error);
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
    const task = await prisma.task.findFirst({
      where: { id, userId },
      include: { attachments: true },
    });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    // Delete attachments
    const { unlink } = await import('fs/promises');
    for (const attachment of task.attachments) {
      const filepath = join(process.cwd(), 'public', attachment.path);
      if (existsSync(filepath)) {
        await unlink(filepath);
      }
    }

    await prisma.task.delete({ where: { id } });

    return NextResponse.json({ message: 'Task deleted' });
  } catch (error) {
    console.error('Error deleting task:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

