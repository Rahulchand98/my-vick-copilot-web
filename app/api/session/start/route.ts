import { NextRequest, NextResponse } from 'next/server';
import { getRequestUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const TRIAL_COOLDOWN_MS = 3 * 60 * 60 * 1000; // 3 hours

export async function POST(req: NextRequest) {
  const session = await getRequestUser(req);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
  if (!user.emailVerified) return NextResponse.json({ error: 'Please verify your email before using the service.' }, { status: 403 });

  const { jobTitle, isFreeSession, jd, resume } = await req.json().catch(() => ({})) as { jobTitle?: string; isFreeSession?: boolean; jd?: string; resume?: string };

  const isUnlimited = user.credits >= 9999;
  const hasCredits = isUnlimited || user.credits >= 0.5;

  const trialUsedAt = user.freeTrialUsedAt;
  const trialRefreshed = !trialUsedAt || (Date.now() - trialUsedAt.getTime() > TRIAL_COOLDOWN_MS);
  const canUseTrial = trialRefreshed;

  if (isFreeSession && !canUseTrial) {
    return NextResponse.json({ error: 'Free trial already used. It refreshes every 3 hours.', code: 'TRIAL_USED' }, { status: 402 });
  }

  if (!hasCredits && !canUseTrial) {
    const nextRefill = trialUsedAt ? new Date(trialUsedAt.getTime() + TRIAL_COOLDOWN_MS) : null;
    return NextResponse.json({
      error: 'No credits remaining.',
      code: 'NO_CREDITS',
      trialRefillAt: nextRefill,
    }, { status: 402 });
  }

  const isTrial = (isFreeSession && canUseTrial) || (!hasCredits && canUseTrial);

  const interviewSession = await prisma.interviewSession.create({
    data: { userId: user.id, jobTitle: jobTitle || null, jd: jd || null, resume: resume || null },
  });

  const trialRefillAt = trialUsedAt && !trialRefreshed
    ? new Date(trialUsedAt.getTime() + TRIAL_COOLDOWN_MS)
    : null;

  return NextResponse.json({ sessionId: interviewSession.id, credits: user.credits, isTrial, trialRefillAt });
}
