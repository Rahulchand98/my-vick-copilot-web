import { NextRequest, NextResponse } from 'next/server';
import { getRequestUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { calcCredits } from '@/lib/plans';

export async function POST(req: NextRequest) {
  const session = await getRequestUser(req);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { sessionId, durationMinutes, transcript, isTrial } = await req.json() as {
    sessionId: string;
    durationMinutes: number;
    transcript?: { question: string; answer: string }[];
    isTrial?: boolean;
  };
  if (!sessionId || !durationMinutes) return NextResponse.json({ error: 'sessionId and durationMinutes required' }, { status: 400 });

  const interviewSession = await prisma.interviewSession.findUnique({ where: { id: sessionId } });
  if (!interviewSession || interviewSession.userId !== session.userId) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  const creditsUsed = calcCredits(durationMinutes);
  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const isUnlimited = user.credits >= 9999;

  await prisma.interviewSession.update({
    where: { id: sessionId },
    data: {
      endedAt: new Date(),
      durationMin: Math.round(durationMinutes),
      creditsUsed,
      transcript: transcript ?? [],
    },
  });

  if (isTrial) {
    await prisma.user.update({ where: { id: session.userId }, data: { freeTrialUsedAt: new Date() } });
  } else if (!isUnlimited) {
    await prisma.user.update({
      where: { id: session.userId },
      data: { credits: { decrement: creditsUsed } },
    });
  }

  const updatedUser = await prisma.user.findUnique({ where: { id: session.userId }, select: { credits: true } });
  return NextResponse.json({ creditsUsed, creditsRemaining: updatedUser?.credits ?? 0 });
}
