import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { sendVerificationEmail } from '@/lib/email';

export async function POST(req: NextRequest) {
  const { email } = await req.json();
  if (!email) return NextResponse.json({ error: 'Email required' }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) return NextResponse.json({ message: 'If that account exists, a verification email has been sent.' });
  if (user.emailVerified) return NextResponse.json({ error: 'Email already verified' }, { status: 400 });

  // Delete old tokens for this user
  await prisma.verificationToken.deleteMany({ where: { userId: user.id } });

  const token = crypto.randomBytes(32).toString('hex');
  await prisma.verificationToken.create({
    data: { userId: user.id, token, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) },
  });

  await sendVerificationEmail(user.email, token);
  return NextResponse.json({ message: 'Verification email sent.' });
}
