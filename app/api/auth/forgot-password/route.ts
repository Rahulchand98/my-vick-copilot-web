import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { sendPasswordResetEmail } from '@/lib/email';

export async function POST(req: NextRequest) {
  const { email } = await req.json();
  if (!email) return NextResponse.json({ error: 'Email required' }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });

  // Always return success to avoid email enumeration
  if (!user) return NextResponse.json({ message: 'If that account exists, a reset link has been sent.' });

  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });

  const token = crypto.randomBytes(32).toString('hex');
  await prisma.passwordResetToken.create({
    data: { userId: user.id, token, expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
  });

  try {
    await sendPasswordResetEmail(user.email, token);
  } catch (e) {
    console.error('Failed to send password reset email:', e);
    return NextResponse.json({ error: 'Failed to send reset email. Please try again later.' }, { status: 500 });
  }
  return NextResponse.json({ message: 'If that account exists, a reset link has been sent.' });
}
