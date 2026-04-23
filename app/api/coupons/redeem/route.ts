import { NextRequest, NextResponse } from 'next/server';
import { getRequestUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const session = await getRequestUser(req);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { code } = await req.json() as { code: string };
  if (!code?.trim()) return NextResponse.json({ error: 'Coupon code required' }, { status: 400 });

  const coupon = await prisma.coupon.findUnique({ where: { code: code.trim().toUpperCase() } });

  if (!coupon) return NextResponse.json({ error: 'Invalid coupon code' }, { status: 404 });
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return NextResponse.json({ error: 'This coupon has expired' }, { status: 400 });
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return NextResponse.json({ error: 'This coupon has reached its usage limit' }, { status: 400 });
  }

  const alreadyUsed = await prisma.couponRedemption.findUnique({
    where: { couponId_userId: { couponId: coupon.id, userId: session.userId } },
  });
  if (alreadyUsed) return NextResponse.json({ error: 'You have already used this coupon' }, { status: 400 });

  const [, user] = await prisma.$transaction([
    prisma.couponRedemption.create({ data: { couponId: coupon.id, userId: session.userId } }),
    prisma.user.update({
      where: { id: session.userId },
      data: { credits: { increment: coupon.credits } },
      select: { credits: true },
    }),
    prisma.coupon.update({ where: { id: coupon.id }, data: { usedCount: { increment: 1 } } }),
  ]);

  return NextResponse.json({ ok: true, creditsAdded: coupon.credits, newBalance: user.credits });
}
