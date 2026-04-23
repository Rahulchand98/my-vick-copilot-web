export const PLANS = {
  basic: {
    name: 'Basic',
    price: 9.99,
    credits: 10,
    type: 'subscription',
    stripePriceId: process.env.STRIPE_PRICE_BASIC!,
    description: '10 credits/month (~10 hours)',
  },
  pro: {
    name: 'Pro',
    price: 24.99,
    credits: 30,
    type: 'subscription',
    stripePriceId: process.env.STRIPE_PRICE_PRO!,
    description: '30 credits/month (~30 hours)',
  },
  starter: {
    name: 'Starter Pack',
    price: 20.99,
    credits: 5,
    type: 'one_time',
    stripePriceId: process.env.STRIPE_PRICE_STARTER!,
    description: '5 credits, never expires',
  },
  value: {
    name: 'Value Pack',
    price: 49.99,
    credits: 14,
    type: 'one_time',
    stripePriceId: process.env.STRIPE_PRICE_VALUE!,
    description: '12 + 2 bonus credits, never expires',
  },
  unlimited: {
    name: 'Annual Unlimited',
    price: 399,
    credits: 9999,
    type: 'annual',
    stripePriceId: process.env.STRIPE_PRICE_UNLIMITED!,
    description: 'Unlimited for 1 year',
  },
} as const;

export type PlanKey = keyof typeof PLANS;

export function calcCredits(durationMinutes: number): number {
  // 0.5 credits per 30 min block, rounded up
  return Math.ceil(durationMinutes / 30) * 0.5;
}
