import { NextRequest, NextResponse } from 'next/server';
import { getRequestUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// Returns API keys + user state to the Electron app after login
export async function GET(req: NextRequest) {
  const session = await getRequestUser(req);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true, name: true, credits: true, plan: true, planExpiresAt: true },
  });
  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  return NextResponse.json({
    user,
    anthropicKey: process.env.ANTHROPIC_API_KEY,
    deepgramKey: process.env.DEEPGRAM_API_KEY,
  });
}
