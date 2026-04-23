'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Zap, Shield, Clock, Infinity, Star } from 'lucide-react';
import Footer from '../components/Footer';
import ThemeToggle from '../components/ThemeToggle';

const plans = [
  {
    id: 'free',
    planKey: null,
    name: 'Free Trial',
    badge: null,
    price: 0,
    unit: '/mo',
    description: 'Try it before you commit.',
    color: 'border-gray-200 dark:border-white/10',
    glow: '',
    cta: 'Get Started Free',
    ctaStyle: 'border border-gray-200 dark:border-white/20 text-gray-700 dark:text-white hover:bg-gray-50 dark:hover:bg-white/5',
    features: [
      '5-minute trial session every 3 hours',
      'AI-powered answer suggestions',
      'Real-time transcription',
      'Basic question detection',
    ],
    missing: ['Priority AI', 'Session history', 'Chrome extension'],
  },
  {
    id: 'basic',
    planKey: 'basic',
    name: 'Basic',
    badge: null,
    price: 9.99,
    unit: '/mo',
    description: 'Perfect for occasional interviews.',
    color: 'border-gray-200 dark:border-white/10',
    glow: '',
    cta: 'Start Basic',
    ctaStyle: 'bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-white/20',
    features: [
      '10 interview sessions / month',
      'AI-powered answer suggestions',
      'Real-time transcription',
      'Advanced question detection',
      'Session history (30 days)',
    ],
    missing: ['Priority AI', 'Chrome extension'],
  },
  {
    id: 'pro',
    planKey: 'pro',
    name: 'Pro',
    badge: 'Most Popular',
    price: 24.99,
    unit: '/mo',
    description: 'For serious job seekers.',
    color: 'border-violet-400 dark:border-violet-500/50',
    glow: 'shadow-xl shadow-violet-200/60 dark:shadow-[0_0_40px_rgba(139,92,246,0.15)]',
    cta: 'Start Pro',
    ctaStyle: 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500',
    features: [
      '30 interview sessions / month',
      'Priority AI (faster responses)',
      'Real-time transcription',
      'Advanced question detection',
      'Full session history',
      'Chrome extension (coming soon)',
      'Priority support',
    ],
    missing: [],
  },
];

const oneTimePlans = [
  {
    id: 'starter',
    planKey: 'starter',
    name: 'Starter Pack',
    credits: 5,
    price: 20.99,
    perSession: '~$4.20',
    description: 'Dip your toes in. No subscription needed.',
    icon: Zap,
    color: 'from-cyan-50 dark:from-cyan-600/20 to-blue-50 dark:to-blue-600/20',
    border: 'border-cyan-200 dark:border-cyan-500/20',
    badge: null,
  },
  {
    id: 'value',
    planKey: 'value',
    name: 'Value Pack',
    credits: 15,
    price: 49.99,
    perSession: '~$3.33',
    description: 'Best for an active job search sprint.',
    icon: Shield,
    color: 'from-violet-50 dark:from-violet-600/20 to-purple-50 dark:to-purple-600/20',
    border: 'border-violet-200 dark:border-violet-500/20',
    badge: 'Best Value',
  },
  {
    id: 'annual',
    planKey: 'unlimited',
    name: 'Annual Unlimited',
    credits: null,
    price: 399,
    perSession: 'unlimited',
    description: 'Land your dream job this year.',
    icon: Infinity,
    color: 'from-amber-50 dark:from-amber-600/20 to-orange-50 dark:to-orange-600/20',
    border: 'border-amber-200 dark:border-amber-500/20',
    badge: null,
  },
];

const faqs = [
  { q: 'Is VickCopilot detectable by interviewers?', a: 'No. VickCopilot runs as a completely separate desktop app and never interacts with your browser, video call, or screen-sharing software. It captures system audio invisibly — interviewers see only your screen and you.' },
  { q: 'What counts as one "session"?', a: 'A session starts when you click "Launch Copilot" and ends when you close the app. Most interviews are 30–60 min. One credit = one session, regardless of duration.' },
  { q: 'Can I try before buying?', a: 'Yes — every account gets a free 5-minute trial session, refreshing every 3 hours. No card required to sign up.' },
  { q: 'Which platforms are supported?', a: 'Windows 10/11 is fully supported. macOS (Apple Silicon and Intel) is in beta. Linux support is planned.' },
  { q: 'Do credits expire?', a: 'One-time pack credits never expire. Monthly plan sessions reset each billing cycle.' },
  { q: 'Can I cancel my subscription anytime?', a: 'Absolutely. Cancel from your dashboard with one click. You keep access until the end of the billing period.' },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      className="border border-gray-200 dark:border-white/8 rounded-2xl overflow-hidden bg-white dark:bg-transparent shadow-sm dark:shadow-none"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
    >
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-6 py-5 text-left hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors">
        <span className="text-sm font-semibold text-gray-900 dark:text-white pr-4">{q}</span>
        <motion.span animate={{ rotate: open ? 45 : 0 }} transition={{ duration: 0.2 }} className="text-gray-400 text-xl shrink-0">+</motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
            <p className="px-6 pb-5 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function PricingPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.ok ? r.json() : null).then(u => { if (u) setLoggedIn(true); });
  }, []);

  const handleCheckout = async (planKey: string | null) => {
    if (!planKey) { window.location.href = loggedIn ? '/launch' : '/signup'; return; }
    if (!loggedIn) { window.location.href = `/signup?plan=${planKey}`; return; }
    setLoadingPlan(planKey);
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planKey }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else alert(data.error || 'Something went wrong');
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#050508] text-gray-900 dark:text-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 border-b border-gray-200 dark:border-white/5 bg-white/90 dark:bg-[#050508]/80 backdrop-blur-xl">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/mascot.png" alt="VickCopilot" width={56} height={56} className="object-contain" />
          <span className="font-bold text-gray-900 dark:text-white text-lg">VickCopilot</span>
        </Link>
        <div className="hidden md:flex items-center gap-8 text-sm text-gray-600 dark:text-gray-400">
          <Link href="/#features" className="hover:text-gray-900 dark:hover:text-white transition-colors">Features</Link>
          <Link href="/pricing" className="text-gray-900 dark:text-white font-semibold">Pricing</Link>
          <Link href="/#demo" className="hover:text-gray-900 dark:hover:text-white transition-colors">Demo</Link>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {loggedIn ? (
            <Link href="/dashboard" className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:from-violet-500 hover:to-indigo-500 transition-all">
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors hidden md:block px-2">Sign in</Link>
              <Link href="/signup" className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:from-violet-500 hover:to-indigo-500 transition-all">
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      <main className="pt-32 pb-24 px-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 bg-violet-100 dark:bg-violet-500/10 border border-violet-300 dark:border-violet-500/20 rounded-full px-4 py-1.5 text-xs font-semibold text-violet-700 dark:text-violet-400 mb-6">
            <Star size={12} /> Simple, transparent pricing
          </div>
          <h1 className="text-5xl font-black mb-4 leading-tight text-gray-900 dark:text-white">
            Invest in your{' '}
            <span className="bg-gradient-to-r from-violet-600 to-cyan-500 bg-clip-text text-transparent">next offer</span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">One great interview can change your career. VickCopilot costs less than an hour of interview coaching.</p>
        </motion.div>

        {/* Subscription Plans */}
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6 mb-20">
          {plans.map((plan, i) => (
            <motion.div key={plan.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: i * 0.1 }}
              className={`relative rounded-2xl border ${plan.color} ${plan.glow} bg-white dark:bg-white/[0.03] p-7 flex flex-col shadow-sm dark:shadow-none`}>
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-bold px-4 py-1 rounded-full">
                  {plan.badge}
                </div>
              )}
              <div className="mb-6">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">{plan.name}</p>
                <div className="flex items-end gap-1 mb-2">
                  <span className="text-4xl font-black text-gray-900 dark:text-white">
                    {plan.price === 0 ? 'Free' : `$${plan.price}`}
                  </span>
                  {plan.price > 0 && <span className="text-gray-400 text-sm pb-1">{plan.unit}</span>}
                </div>
                <p className="text-sm text-gray-500 mt-2">{plan.description}</p>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map(f => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-gray-700 dark:text-gray-300">
                    <Check size={14} className="text-green-500 dark:text-green-400 mt-0.5 shrink-0" /> {f}
                  </li>
                ))}
                {plan.missing.map(f => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-gray-300 dark:text-gray-600 line-through">
                    <span className="w-3.5 h-3.5 mt-0.5 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <button onClick={() => handleCheckout(plan.planKey)} disabled={loadingPlan === plan.planKey}
                className={`w-full text-center py-3 rounded-xl text-sm font-semibold transition-all disabled:opacity-60 ${plan.ctaStyle}`}>
                {loadingPlan === plan.planKey ? 'Redirecting...' : plan.cta}
              </button>
            </motion.div>
          ))}
        </div>

        {/* One-time packs */}
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="max-w-5xl mx-auto mb-24">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">One-time purchases</p>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white">No subscription? No problem.</h2>
            <p className="text-gray-500 mt-2">Buy credits once, use them whenever.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {oneTimePlans.map((plan, i) => {
              const Icon = plan.icon;
              return (
                <motion.div key={plan.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.1 }} whileHover={{ scale: 1.02 }}
                  className={`relative rounded-2xl border ${plan.border} bg-gradient-to-br ${plan.color} p-7 shadow-sm dark:shadow-none`}>
                  {plan.badge && (
                    <div className="absolute -top-3 left-6 bg-violet-600 text-white text-xs font-bold px-3 py-1 rounded-full">{plan.badge}</div>
                  )}
                  <Icon size={20} className="text-gray-500 dark:text-white/60 mb-4" />
                  <p className="font-bold text-gray-900 dark:text-white text-lg mb-1">{plan.name}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-5">{plan.description}</p>
                  <div className="flex items-end gap-2 mb-1">
                    <span className="text-3xl font-black text-gray-900 dark:text-white">${plan.price}</span>
                    <span className="text-gray-400 text-sm pb-1">one-time</span>
                  </div>
                  {plan.credits && <p className="text-xs text-gray-500 mb-1">{plan.credits} sessions · {plan.perSession} per session</p>}
                  {!plan.credits && <p className="text-xs text-gray-500 mb-1">Unlimited sessions for 12 months</p>}
                  <button onClick={() => handleCheckout(plan.planKey)} disabled={loadingPlan === plan.planKey}
                    className="mt-5 w-full text-center py-2.5 rounded-xl text-sm font-semibold bg-white/60 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 text-gray-900 dark:text-white transition-colors border border-white/80 dark:border-transparent disabled:opacity-60">
                    {loadingPlan === plan.planKey ? 'Redirecting...' : 'Buy Now'}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Trust signals */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 mb-24">
          {[
            { icon: Shield, label: 'Secure payments', sub: 'Powered by Stripe' },
            { icon: Clock, label: 'Cancel anytime', sub: 'No lock-in contracts' },
            { icon: Zap, label: 'Instant access', sub: 'Start in 60 seconds' },
            { icon: Star, label: '5-min free trial', sub: 'No card required' },
          ].map(({ icon: Icon, label, sub }) => (
            <div key={label} className="flex flex-col items-center text-center p-5 rounded-2xl border border-gray-200 dark:border-white/5 bg-gray-50 dark:bg-white/[0.02] shadow-sm dark:shadow-none">
              <Icon size={20} className="text-violet-600 dark:text-violet-400 mb-3" />
              <p className="text-sm font-semibold text-gray-900 dark:text-white">{label}</p>
              <p className="text-xs text-gray-500 mt-1">{sub}</p>
            </div>
          ))}
        </motion.div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto mb-24">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10">
            <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">Frequently asked</h2>
            <p className="text-gray-500">Everything you need to know before buying.</p>
          </motion.div>
          <div className="space-y-3">{faqs.map(faq => <FaqItem key={faq.q} {...faq} />)}</div>
        </div>

        {/* CTA */}
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="max-w-2xl mx-auto text-center">
          <div className="relative rounded-3xl border border-violet-200 dark:border-violet-500/20 bg-gradient-to-br from-violet-50 dark:from-violet-900/20 to-indigo-50 dark:to-indigo-900/20 p-12 overflow-hidden shadow-xl dark:shadow-none">
            <div className="relative">
              <p className="text-4xl mb-4">🚀</p>
              <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-3">Ready to ace your next interview?</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-8">Join thousands of candidates who refused to wing it.</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href={loggedIn ? '/launch' : '/signup'} className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-8 py-4 rounded-xl font-bold transition-all">Start Free Trial</Link>
                <Link href="/#demo" className="border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:border-gray-300 dark:hover:border-white/20 px-8 py-4 rounded-xl font-semibold transition-all">Watch Demo</Link>
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-600 mt-5">No credit card required · 5-min trial included</p>
            </div>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
