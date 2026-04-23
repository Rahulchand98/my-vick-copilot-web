import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { sendVerificationEmail } from '@/lib/email';

const ALLOWED_DOMAINS = new Set([
  'gmail.com','googlemail.com','yahoo.com','yahoo.co.uk','yahoo.co.in','ymail.com',
  'outlook.com','hotmail.com','hotmail.co.uk','live.com','live.co.uk','msn.com',
  'icloud.com','me.com','mac.com','protonmail.com','proton.me','pm.me',
  'aol.com','zoho.com','fastmail.com','fastmail.fm','tutanota.com','tuta.io',
  'gmx.com','gmx.net','gmx.de','mail.com','rediffmail.com','yandex.com',
  'yandex.ru','mail.ru','qq.com','163.com','naver.com',
]);

function isAllowedEmail(email: string) {
  const domain = email.toLowerCase().split('@')[1];
  if (!domain) return false;
  if (domain.endsWith('.edu')) return true;
  return ALLOWED_DOMAINS.has(domain);
}

export async function POST(req: NextRequest) {
  const { email, password, name } = await req.json();

  if (!email || !password) return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
  if (!isAllowedEmail(email)) return NextResponse.json({ error: 'Please use a recognized email provider (Gmail, Outlook, Yahoo, etc.)' }, { status: 400 });

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) return NextResponse.json({ error: 'Account already exists' }, { status: 409 });

  const hashed = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email: email.toLowerCase(), password: hashed, name: name?.trim() || null, credits: 0 },
  });

  const token = crypto.randomBytes(32).toString('hex');
  await prisma.verificationToken.create({
    data: {
      userId: user.id,
      token,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  try {
    await sendVerificationEmail(user.email, token);
  } catch (e) {
    console.error('Failed to send verification email:', e);
    return NextResponse.json({ error: 'Account created but failed to send verification email. Please contact support.' }, { status: 500 });
  }

  return NextResponse.json({ message: 'Account created. Please check your email to verify your account.' });
}
