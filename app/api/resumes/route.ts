import { NextRequest, NextResponse } from 'next/server';
import { getRequestUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const resumes = await prisma.savedResume.findMany({
    where: { userId: user.userId },
    orderBy: { createdAt: 'desc' },
    select: { id: true, name: true, createdAt: true },
  });
  return NextResponse.json(resumes);
}

export async function POST(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { name, content } = await req.json() as { name: string; content: string };
  if (!name || !content) return NextResponse.json({ error: 'name and content required' }, { status: 400 });
  const resume = await prisma.savedResume.create({ data: { userId: user.userId, name, content } });
  return NextResponse.json(resume);
}

export async function DELETE(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await req.json() as { id: string };
  const resume = await prisma.savedResume.findUnique({ where: { id } });
  if (!resume || resume.userId !== user.userId) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  await prisma.savedResume.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
