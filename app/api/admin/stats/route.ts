import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { prisma } from '@/lib/prisma';

function getPeriodFilter(period: string): { gte?: Date; lt?: Date } {
  const now = new Date();
  switch (period) {
    case 'today': {
      const gte = new Date(now); gte.setHours(0, 0, 0, 0);
      return { gte };
    }
    case 'yesterday': {
      const gte = new Date(now); gte.setDate(gte.getDate() - 1); gte.setHours(0, 0, 0, 0);
      const lt = new Date(now); lt.setHours(0, 0, 0, 0);
      return { gte, lt };
    }
    case 'week':
      return { gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) };
    case 'month':
      return { gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) };
    case 'year':
      return { gte: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) };
    default:
      return {};
  }
}

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const period = new URL(req.url).searchParams.get('period') || 'month';
  const dateFilter = getPeriodFilter(period);

  const [
    totalUsers, totalSessions, totalRevenue, totalCreditsGiven,
    periodUsers, periodSessions, periodRevenue, periodCredits,
    recentUsers,
  ] = await Promise.all([
    // All-time totals
    prisma.user.count(),
    prisma.interviewSession.count(),
    prisma.purchase.aggregate({ _sum: { amount: true } }),
    prisma.purchase.aggregate({ _sum: { creditsAdded: true } }),
    // Period-specific
    prisma.user.count({ where: { createdAt: dateFilter } }),
    prisma.interviewSession.count({ where: { createdAt: dateFilter } }),
    prisma.purchase.aggregate({ where: { createdAt: dateFilter }, _sum: { amount: true } }),
    prisma.purchase.aggregate({ where: { createdAt: dateFilter }, _sum: { creditsAdded: true } }),
    // Recent sign-ups (always last 10)
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: { id: true, email: true, name: true, credits: true, plan: true, createdAt: true },
    }),
  ]);

  return NextResponse.json({
    allTime: {
      totalUsers,
      totalSessions,
      totalRevenueCents: totalRevenue._sum.amount ?? 0,
      totalCreditsGiven: totalCreditsGiven._sum.creditsAdded ?? 0,
    },
    period: {
      newUsers: periodUsers,
      newSessions: periodSessions,
      revenueCents: periodRevenue._sum.amount ?? 0,
      creditsGiven: periodCredits._sum.creditsAdded ?? 0,
    },
    recentUsers,
  });
}
