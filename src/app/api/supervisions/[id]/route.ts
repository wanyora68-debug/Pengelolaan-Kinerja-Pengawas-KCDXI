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

    const supervision = await prisma.supervision.findFirst({
      where: { id, userId },
      include: { attachments: true },
    });

    if (!supervision) {
      return NextResponse.json({ error: 'Supervision not found' }, { status: 404 });
    }

    const type = formData.get('type') as 'AKADEMIK' | 'MANAJERIAL';
    const date = formData.get('date') as string;
    const notes = formData.get('notes') as string;
    const schoolId = formData.get('schoolId') as string;
    const files = formData.getAll('files') as File[];

    await ensureUploadDir();

    // Delete old attachments if new files are uploaded
    if (files.length > 0 && files[0].size > 0) {
      for (const attachment of supervision.attachments) {
        const filepath = join(process.cwd(), 'public', attachment.path);
        if (existsSync(filepath)) {
          await unlink(filepath);
        }
        await prisma.attachment.delete({ where: { id: attachment.id } });
      }
    }

    const updated = await prisma.supervision.update({
      where: { id },
      data: {
        type,
        date: new Date(date),
        notes: notes || null,
        schoolId,
      },
      include: {
        school: true,
        attachments: true,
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
          supervisionId: updated.id,
        },
      });
    }

    const final = await prisma.supervision.findUnique({
      where: { id },
      include: {
        school: true,
        attachments: true,
      },
    });

    return NextResponse.json(final);
  } catch (error) {
    console.error('Error updating supervision:', error);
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
    const supervision = await prisma.supervision.findFirst({
      where: { id, userId },
      include: { attachments: true },
    });

    if (!supervision) {
      return NextResponse.json({ error: 'Supervision not found' }, { status: 404 });
    }

    // Delete attachments
    for (const attachment of supervision.attachments) {
      const filepath = join(process.cwd(), 'public', attachment.path);
      if (existsSync(filepath)) {
        await unlink(filepath);
      }
    }

    await prisma.supervision.delete({ where: { id } });

    return NextResponse.json({ message: 'Supervision deleted' });
  } catch (error) {
    console.error('Error deleting supervision:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

