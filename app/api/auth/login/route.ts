import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { signToken, createAuthCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  if (!email || !password) return NextResponse.json({ error: 'Email and password required' }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });

  if (!user.emailVerified) return NextResponse.json({ error: 'Please verify your email before logging in. Check your inbox for the verification link.', unverified: true }, { status: 403 });

  const token = await signToken({ userId: user.id, email: user.email });
  const res = NextResponse.json({
    user: { id: user.id, email: user.email, name: user.name, credits: user.credits, plan: user.plan },
    token, // included for Electron app (can't use cookies cross-origin)
  });
  res.cookies.set(createAuthCookie(token));
  return res;
}
