import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getRequestUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { PLANS, PlanKey } from '@/lib/plans';

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

export async function POST(req: NextRequest) {
  if (!stripe) return NextResponse.json({ error: 'Payments not configured' }, { status: 503 });

  const session = await getRequestUser(req);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const { plan } = await req.json() as { plan: PlanKey };
  const planConfig = PLANS[plan];
  if (!planConfig) return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const isSubscription = planConfig.type === 'subscription' || planConfig.type === 'annual';

  const checkoutSession = await stripe.checkout.sessions.create({
    customer_email: user.email,
    mode: isSubscription ? 'subscription' : 'payment',
    line_items: [{ price: planConfig.stripePriceId, quantity: 1 }],
    metadata: { userId: user.id, plan },
    success_url: `${appUrl}/dashboard?success=1`,
    cancel_url: `${appUrl}/pricing`,
  });

  return NextResponse.json({ url: checkoutSession.url });
}
