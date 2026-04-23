import { NextRequest, NextResponse } from 'next/server';
import { getRequestUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function DELETE(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { sessionId } = await req.json() as { sessionId: string };
  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 });

  const session = await prisma.interviewSession.findUnique({ where: { id: sessionId } });
  if (!session || session.userId !== user.userId) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  await prisma.interviewSession.delete({ where: { id: sessionId } });
  return NextResponse.json({ ok: true });
}
