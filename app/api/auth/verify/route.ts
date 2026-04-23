import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { signToken, createAuthCookie } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const token = new URL(req.url).searchParams.get('token');
  if (!token) return NextResponse.redirect(new URL('/login?error=invalid_token', req.url));

  const record = await prisma.verificationToken.findUnique({ where: { token } });

  if (!record || record.expiresAt < new Date()) {
    await prisma.verificationToken.deleteMany({ where: { token } }).catch(() => {});
    return NextResponse.redirect(new URL('/login?error=token_expired', req.url));
  }

  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { emailVerified: true } }),
    prisma.verificationToken.delete({ where: { id: record.id } }),
  ]);

  const user = await prisma.user.findUnique({
    where: { id: record.userId },
    select: { id: true, email: true, name: true, credits: true, plan: true },
  });

  if (!user) return NextResponse.redirect(new URL('/login?error=invalid_token', req.url));

  const jwt = await signToken({ userId: user.id, email: user.email });
  const res = NextResponse.redirect(new URL('/dashboard?verified=1', req.url));
  res.cookies.set(createAuthCookie(jwt));
  return res;
}
