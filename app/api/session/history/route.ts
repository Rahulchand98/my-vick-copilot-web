import { NextRequest, NextResponse } from 'next/server';
import { getRequestUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const session = await getRequestUser(req);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const sessions = await prisma.interviewSession.findMany({
    where: { userId: session.userId },
    orderBy: { startedAt: 'desc' },
    take: 20,
  });

  return NextResponse.json(sessions);
}
