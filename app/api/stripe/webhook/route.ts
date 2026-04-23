import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { prisma } from '@/lib/prisma';
import { PLANS, PlanKey } from '@/lib/plans';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature')!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: 'Webhook signature failed' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const { userId, plan } = session.metadata as { userId: string; plan: PlanKey };
    const planConfig = PLANS[plan];

    const isUnlimited = planConfig.credits >= 9999;
    const expiresAt = planConfig.type === 'annual'
      ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      : planConfig.type === 'subscription'
        ? new Date(Date.now() + 31 * 24 * 60 * 60 * 1000)
        : null;

    await prisma.user.update({
      where: { id: userId },
      data: {
        credits: isUnlimited ? 9999 : { increment: planConfig.credits },
        plan,
        planExpiresAt: expiresAt,
      },
    });

    await prisma.purchase.create({
      data: {
        userId,
        stripeSessionId: session.id,
        type: planConfig.type,
        plan,
        amount: session.amount_total || 0,
        creditsAdded: planConfig.credits,
      },
    });
  }

  // Reset monthly subscription credits on renewal
  if (event.type === 'invoice.payment_succeeded') {
    const invoice = event.data.object as Stripe.Invoice;
    const subId = (invoice as { subscription?: string }).subscription;
    if (!subId) return NextResponse.json({ ok: true });

    const sub = await stripe.subscriptions.retrieve(subId as string);
    const planKey = sub.metadata?.plan as PlanKey | undefined;
    if (!planKey || !PLANS[planKey]) return NextResponse.json({ ok: true });

    const customerId = invoice.customer as string;
    const customer = await stripe.customers.retrieve(customerId) as Stripe.Customer;
    const user = await prisma.user.findUnique({ where: { email: customer.email! } });
    if (!user) return NextResponse.json({ ok: true });

    await prisma.user.update({
      where: { id: user.id },
      data: {
        credits: PLANS[planKey].credits,
        planExpiresAt: new Date(Date.now() + 31 * 24 * 60 * 60 * 1000),
      },
    });
  }

  return NextResponse.json({ ok: true });
}
