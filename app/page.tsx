'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import Footer from './components/Footer';
import ThemeToggle from './components/ThemeToggle';

const fadeUp = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6 } } };
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };

function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);
  return scrolled;
}

function Nav() {
  const scrolled = useScrolled();
  return (
    <motion.nav initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-white/90 dark:bg-[#050507]/88 backdrop-blur-xl border-b border-gray-200 dark:border-white/8 shadow-sm dark:shadow-xl dark:shadow-black/30' : 'bg-transparent'}`}>
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/mascot.png" alt="VickCopilot" width={38} height={38} className="object-contain" />
          <span className="font-black text-gray-900 dark:text-white text-lg tracking-tight">Vick<span className="text-[#FF6B57]">Copilot</span></span>
        </Link>
        <div className="hidden md:flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
          <a href="#features" className="hover:text-gray-900 dark:hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5">Features</a>
          <a href="#demo"     className="hover:text-gray-900 dark:hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5">Demo</a>
          <a href="#pricing"  className="hover:text-gray-900 dark:hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5">Pricing</a>
          <a href="#faq"      className="hover:text-gray-900 dark:hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5">FAQ</a>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/login"  className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors hidden md:block px-3 py-2">Sign in</Link>
          <Link href="/signup" className="text-sm bg-gradient-to-r from-[#FF6B57] to-[#ff8f57] hover:opacity-90 text-white px-4 py-2 rounded-xl font-bold transition-all shadow-lg shadow-[#FF6B57]/25 hover:scale-105 hover:shadow-[#FF6B57]/40">
            Get Started Free
          </Link>
        </div>
      </div>
    </motion.nav>
  );
}

const TRANSCRIPT = [
  { q: true,  text: 'Tell me about a time you led a cross-functional team.' },
  { q: false, text: 'At my previous role, I led a team of 8 across engineering and design to ship a product in 6 weeks...' },
  { q: true,  text: 'How did you handle conflicting priorities?' },
  { q: false, text: 'I used a priority matrix to align stakeholders on what truly mattered for the quarter...' },
];
const SUGGESTIONS = [
  '✨ Mention specific metrics — team size, timeline, impact',
  '💡 Use the STAR framework here for structure',
  '🎯 Reference your unique leadership philosophy',
  '⚡ Keep this answer under 90 seconds',
];

function HeroMockup() {
  const [visibleLines, setVisibleLines] = useState(1);
  const [suggestionIdx, setSuggestionIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setVisibleLines(v => v >= TRANSCRIPT.length ? 1 : v + 1), 2000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const t = setInterval(() => setSuggestionIdx(i => (i + 1) % SUGGESTIONS.length), 2800);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="relative w-full max-w-2xl mx-auto animate-float">
      <div className="absolute inset-0 bg-gradient-to-r from-[#FF6B57]/15 to-[#ff8f57]/10 rounded-3xl blur-3xl scale-110" />
      <div className="relative bg-[#0a0a12] border border-white/10 rounded-2xl overflow-hidden shadow-2xl shadow-black/60">
        {/* Title bar */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-white/[0.02]">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-400/70" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/70" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-400/70" />
          </div>
          <div className="flex-1 flex items-center justify-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#7ED957] animate-pulse" />
            <span className="text-xs text-gray-400 font-medium">Live Interview — Google Meet</span>
          </div>
        </div>
        <div className="grid grid-cols-5">
          {/* Transcript */}
          <div className="col-span-3 p-4 border-r border-white/5 min-h-[260px]">
            <p className="text-[10px] text-gray-600 uppercase tracking-widest mb-3 font-semibold">Transcript</p>
            <div className="space-y-2">
              <AnimatePresence mode="popLayout">
                {TRANSCRIPT.slice(0, visibleLines).map((line, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}
                    className={`text-xs rounded-lg px-3 py-2 ${line.q
                      ? 'bg-white/5 text-gray-300'
                      : 'bg-[#FF6B57]/8 text-[#FF6B57] border border-[#FF6B57]/20'}`}>
                    <span className="font-semibold mr-1">{line.q ? '🎙' : '💬'}</span>{line.text}
                  </motion.div>
                ))}
              </AnimatePresence>
              <div className="flex items-center gap-1 pl-1 pt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B57] animate-pulse" />
                <span className="text-gray-600 text-xs animate-blink">|</span>
              </div>
            </div>
          </div>
          {/* AI Coach */}
          <div className="col-span-2 p-4 bg-white/[0.01]">
            <p className="text-[10px] text-gray-600 uppercase tracking-widest mb-3 font-semibold">AI Coach</p>
            <AnimatePresence mode="wait">
              <motion.div key={suggestionIdx} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35 }}
                className="bg-[#FF6B57]/8 border border-[#FF6B57]/20 rounded-xl p-3 text-xs text-[#FF6B57] leading-relaxed mb-3">
                {SUGGESTIONS[suggestionIdx]}
              </motion.div>
            </AnimatePresence>
            {['Confidence', 'Clarity', 'Depth'].map((label, i) => (
              <div key={label} className="mb-2">
                <div className="flex justify-between text-[9px] text-gray-600 mb-0.5"><span>{label}</span><span>{[82, 91, 74][i]}%</span></div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${[82, 91, 74][i]}%` }} transition={{ delay: 0.5 + i * 0.2, duration: 0.8 }}
                    className="h-full bg-gradient-to-r from-[#FF6B57] to-[#ff8f57] rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AnimatedSection({ children, id, className = '' }: { children: React.ReactNode; id?: string; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.section id={id} ref={ref} variants={stagger} initial="hidden" animate={inView ? 'show' : 'hidden'} className={className}>
      {children}
    </motion.section>
  );
}

const PLATFORMS = ['Zoom', 'Google Meet', 'Microsoft Teams', 'LeetCode', 'HackerRank', 'Codility', 'Greenhouse', 'Workday'];
const PLATFORM_ICONS: Record<string, string> = { 'Zoom': '📹', 'Google Meet': '🎥', 'Microsoft Teams': '💼', 'LeetCode': '💻', 'HackerRank': '🧑‍💻', 'Codility': '⚡', 'Greenhouse': '🌿', 'Workday': '📋' };
const DOUBLED = [...PLATFORMS, ...PLATFORMS];

const FEATURES = [
  { icon: '⚡', title: 'Real-Time AI Suggestions', desc: 'Get instant, context-aware answers as questions are asked — invisible to your interviewer.' },
  { icon: '🎙', title: 'Live Transcription', desc: 'Every word captured in real time. Never miss a question or lose track of what was said.' },
  { icon: '💻', title: 'Coding Support', desc: 'Instant hints and pseudocode for technical interviews on LeetCode, HackerRank, and more.' },
  { icon: '📄', title: 'Resume & JD Matching', desc: 'Feed your resume and job description — AI tailors answers to your specific background.' },
  { icon: '📊', title: 'Interview Reports', desc: 'Detailed post-interview analysis: strengths, weak spots, and what to improve next time.' },
  { icon: '🌍', title: 'Multi-Language', desc: 'Supports English, Spanish, French, German, Hindi, and 20+ languages out of the box.' },
];

const TESTIMONIALS = [
  { name: 'Priya S.',   role: 'SWE @ Meta',               text: 'I landed my Meta offer after 3 failed loops. VickCopilot helped me stay calm and structure my answers perfectly.' },
  { name: 'James K.',   role: 'PM @ Stripe',               text: 'The real-time suggestions during my PM interview were a game changer. Felt like having a coach whispering in my ear.' },
  { name: 'Ananya R.',  role: 'Data Scientist @ Netflix',  text: "The coding support during my technical round was incredible. It doesn't give you answers — it guides your thinking." },
  { name: 'Carlos M.',  role: 'Backend Eng @ Shopify',     text: 'I used it for 5 interviews in a row. Offers from 3 of them. The session analysis reports alone are worth every penny.' },
];

const FAQS = [
  { q: 'Can interviewers detect it?',               a: 'No. VickCopilot runs as a transparent overlay and is completely invisible on screen shares. It only captures audio locally on your device.' },
  { q: 'How does the free trial work?',             a: 'Every account gets a 5-minute free session that refreshes every 3 hours. No credit card required to try it.' },
  { q: 'Does it work on all video call platforms?', a: 'Yes — Zoom, Google Meet, Microsoft Teams, and any other platform that uses your microphone.' },
  { q: 'What about coding interviews?',             a: 'VickCopilot supports LeetCode, HackerRank, Codility, and similar platforms with dedicated coding hints and explanations.' },
  { q: 'Is my data private?',                       a: 'Audio is processed locally and never stored permanently. Transcripts are saved only to your account and never shared with third parties.' },
  { q: 'Do I need to install anything?',            a: 'Yes — a lightweight desktop app for Windows or Mac. The app is under 150MB and installs in under a minute.' },
];

const AVATARS = ['from-[#FF6B57] to-[#ff8f57]', 'from-[#7ED957] to-[#4ade80]', 'from-[#60a5fa] to-[#818cf8]', 'from-[#f59e0b] to-[#ef4444]'];

export default function LandingPage() {
  const [faqOpen, setFaqOpen] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-white dark:bg-[#050507] text-gray-900 dark:text-white overflow-x-hidden">
      <Nav />

      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center pt-24 pb-20 px-6 overflow-hidden">
        {/* Background glows */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-[#050507] dark:via-[#09090f] dark:to-[#050507]" />
        <div className="absolute inset-0 dark:block hidden" style={{backgroundImage:'linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px)',backgroundSize:'60px 60px',maskImage:'radial-gradient(ellipse 80% 80% at 60% 50%,black 0%,transparent 75%)'}} />
        <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] bg-[#FF6B57]/8 dark:bg-[#FF6B57]/8 rounded-full blur-3xl animate-float-slow" />
        <div className="absolute bottom-1/3 left-1/5  w-80 h-80 bg-[#7ED957]/6 dark:bg-[#7ED957]/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />

        <div className="relative z-10 max-w-6xl mx-auto w-full">
          <div className="grid md:grid-cols-2 gap-12 items-center">

            {/* Left — text */}
            <div>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 bg-[#7ED957]/10 border border-[#7ED957]/25 rounded-full px-4 py-1.5 text-sm text-[#7ED957] mb-8">
                <span className="w-2 h-2 rounded-full bg-[#7ED957] animate-pulse" />
                Now available for Windows &amp; Mac
              </motion.div>

              <motion.h1 initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
                className="text-5xl md:text-[68px] font-black leading-[1.06] mb-6 tracking-tight text-gray-900 dark:text-white">
                Ace Every Interview
                <span className="block bg-gradient-to-r from-[#FF6B57] via-[#ff8f57] to-[#ffb347] bg-clip-text text-transparent">
                  with AI by Your Side
                </span>
              </motion.h1>

              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}
                className="text-lg text-gray-500 dark:text-gray-400 max-w-lg mb-10 leading-relaxed">
                Real-time AI suggestions, live transcription, and instant coaching — all completely invisible to your interviewer. Land the role you deserve.
              </motion.p>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
                className="flex flex-wrap gap-4 mb-10">
                <Link href="/signup"
                  className="relative bg-gradient-to-r from-[#FF6B57] to-[#ff8f57] text-white px-8 py-4 rounded-2xl font-bold text-lg transition-all hover:scale-105 hover:shadow-2xl hover:shadow-[#FF6B57]/40 shadow-lg shadow-[#FF6B57]/25 overflow-hidden group">
                  <span className="relative z-10">Try Free — No Card Needed</span>
                  <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-12" />
                </Link>
                <a href="#demo"
                  className="border border-white/10 text-gray-300 hover:text-white hover:border-white/25 hover:bg-white/5 px-8 py-4 rounded-2xl font-bold text-lg transition-all hover:scale-105">
                  See it Live →
                </a>
              </motion.div>

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
                className="flex flex-wrap items-center gap-6 text-sm text-gray-500">
                {['✓ Invisible on screen share', '✓ Works on all video platforms', '✓ 5-min free trial, no card'].map(t => (
                  <span key={t} className="flex items-center gap-1.5">{t}</span>
                ))}
              </motion.div>

              {/* Stats */}
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
                className="flex gap-8 mt-10 pt-8 border-t border-gray-200 dark:border-white/8">
                {[['50K+','Active users'],['4.9★','Average rating'],['99%','Stealth rate']].map(([val,lbl]) => (
                  <div key={lbl}>
                    <div className="text-2xl font-black text-gray-900 dark:text-white">{val}</div>
                    <div className="text-xs text-gray-500 mt-1">{lbl}</div>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right — mascot + floating cards */}
            <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.3 }}
              className="relative flex items-center justify-center h-[520px]">

              {/* Glow */}
              <div className="absolute w-80 h-80 bg-[#FF6B57]/12 rounded-full blur-3xl" />

              {/* Floating card: Live transcript */}
              <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-8 left-0 bg-white/95 dark:bg-[#0a0a14]/90 backdrop-blur-xl border border-gray-200 dark:border-white/10 rounded-2xl p-4 min-w-[190px] z-10 shadow-xl">
                <div className="flex items-center gap-2 text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7ED957] animate-pulse" /> Live Transcript
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">&ldquo;Tell me about your experience with distributed systems...&rdquo;</div>
              </motion.div>

              {/* Mascot */}
              <motion.div animate={{ y: [0, -18, 0] }} transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                className="relative z-20">
                <Image src="/mascot.png" alt="VickCopilot" width={340} height={340} className="object-contain drop-shadow-2xl" style={{filter:'drop-shadow(0 32px 64px rgba(255,107,87,0.22))'}} />
              </motion.div>

              {/* Floating card: AI Suggestion */}
              <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                className="absolute top-16 right-0 bg-white/95 dark:bg-[#0a0a14]/90 backdrop-blur-xl border border-gray-200 dark:border-white/10 rounded-2xl p-4 min-w-[185px] z-10 shadow-xl">
                <div className="inline-block text-[10px] font-bold bg-[#FF6B57]/15 border border-[#FF6B57]/25 text-[#FF6B57] px-2 py-0.5 rounded-md mb-2">AI Suggestion</div>
                <div className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">Highlight the 40% latency reduction — strong opener for this role.</div>
              </motion.div>

              {/* Floating card: Summary */}
              <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
                className="absolute bottom-16 left-8 bg-white/95 dark:bg-[#0a0a14]/90 backdrop-blur-xl border border-gray-200 dark:border-white/10 rounded-2xl p-4 min-w-[175px] z-10 shadow-xl">
                <div className="inline-block text-[10px] font-bold bg-[#7ED957]/12 border border-[#7ED957]/22 text-[#7ED957] px-2 py-0.5 rounded-md mb-2">Summary</div>
                <div className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">3 topics covered · 2 follow-ups · Strong ✓</div>
              </motion.div>

            </motion.div>
          </div>
        </div>
      </section>

      {/* ── PLATFORMS MARQUEE ────────────────────────────── */}
      <section className="py-14 border-y border-gray-200 dark:border-white/5 overflow-hidden bg-gray-50 dark:bg-white/[0.015]">
        <p className="text-center text-[11px] text-gray-500 uppercase tracking-widest mb-6 font-semibold">Works on every platform</p>
        <div className="flex animate-marquee">
          {DOUBLED.map((p, i) => (
            <div key={i} className="inline-flex items-center gap-2.5 mx-8 text-gray-500 shrink-0">
              <span className="text-xl">{PLATFORM_ICONS[p]}</span>
              <span className="font-semibold text-sm">{p}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── PROBLEM → SOLUTION + FEATURES ───────────────── */}
      <AnimatedSection id="features" className="py-24 max-w-6xl mx-auto px-6">
        <motion.div variants={fadeUp} className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-[#FF6B57]/10 border border-[#FF6B57]/22 text-[#FF6B57] text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-5">
            Why VickCopilot
          </div>
          <h2 className="text-4xl md:text-5xl font-black mb-4 text-gray-900 dark:text-white">Interviews are stressful.<br /><span className="text-gray-500 dark:text-gray-400">We change that.</span></h2>
        </motion.div>

        {/* Pain → Fix cards */}
        <div className="grid md:grid-cols-3 gap-5 mb-20">
          {[
            { pain: '😰 Blanking under pressure',   fix: '⚡ AI suggestions appear instantly so you never freeze' },
            { pain: '🤷 Generic, forgettable answers', fix: '🎯 Personalised to YOUR resume and the exact JD' },
            { pain: '🔁 No way to improve after',   fix: '📊 Detailed session reports with actionable coaching' },
          ].map((item, i) => (
            <motion.div key={i} variants={fadeUp}
              whileHover={{ y: -4 }}
              className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-2xl p-6 hover:border-[#FF6B57]/25 transition-all shadow-sm dark:shadow-none">
              <p className="text-gray-400 dark:text-gray-600 text-sm mb-3 line-through">{item.pain}</p>
              <div className="h-px bg-gradient-to-r from-[#FF6B57]/40 to-transparent mb-3" />
              <p className="text-gray-900 dark:text-white font-semibold text-sm">{item.fix}</p>
            </motion.div>
          ))}
        </div>

        <motion.div variants={fadeUp} className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white">Everything you need to win</h2>
        </motion.div>

        {/* Feature grid */}
        <div className="grid md:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} variants={fadeUp}
              whileHover={{ y: -5 }}
              className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-2xl p-6 hover:border-[#FF6B57]/25 transition-all cursor-default shadow-sm dark:shadow-none">
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </AnimatedSection>

      {/* ── DEMO ────────────────────────────────────────── */}
      <section id="demo" className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#FF6B57]/4 to-transparent" />
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <div className="inline-flex items-center gap-2 bg-[#FF6B57]/10 border border-[#FF6B57]/22 text-[#FF6B57] text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-5">
              Live Demo
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white">Watch it work in real time</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-4 max-w-xl mx-auto text-lg">This is exactly what VickCopilot looks like during a live interview.</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15 }}>
            <HeroMockup />
          </motion.div>
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.4 }}
            className="flex justify-center mt-10">
            <Link href="/signup" className="bg-gradient-to-r from-[#FF6B57] to-[#ff8f57] hover:opacity-90 text-white px-8 py-3.5 rounded-2xl font-bold transition-all hover:scale-105 shadow-lg shadow-[#FF6B57]/25">
              Try it yourself — Free
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── TESTIMONIALS ────────────────────────────────── */}
      <AnimatedSection className="py-24 max-w-6xl mx-auto px-6">
        <motion.div variants={fadeUp} className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-[#FF6B57]/10 border border-[#FF6B57]/22 text-[#FF6B57] text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-5">
            Testimonials
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white">Candidates who made it</h2>
        </motion.div>
        <div className="grid md:grid-cols-2 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <motion.div key={i} variants={fadeUp} whileHover={{ y: -4 }}
              className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-2xl p-6 hover:border-[#FF6B57]/25 transition-all shadow-sm dark:shadow-none">
              <div className="text-yellow-400 text-sm mb-4">★★★★★</div>
              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-5">&ldquo;{t.text}&rdquo;</p>
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${AVATARS[i]} flex items-center justify-center text-sm font-bold text-white shrink-0`}>{t.name[0]}</div>
                <div>
                  <p className="font-semibold text-sm text-gray-900 dark:text-white">{t.name}</p>
                  <p className="text-gray-500 text-xs">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </AnimatedSection>

      {/* ── PRICING ─────────────────────────────────────── */}
      <section id="pricing" className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#FF6B57]/3 to-transparent" />
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <div className="inline-flex items-center gap-2 bg-[#FF6B57]/10 border border-[#FF6B57]/22 text-[#FF6B57] text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-5">
              Pricing
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white">One interview can change everything.</h2>
            <p className="text-gray-500 mt-4">Start free. Upgrade when you&apos;re ready.</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {[
              { name: 'Free',  price: '$0',     period: '',    desc: 'Try before you commit',     features: ['5-min free trial every 3h','All platforms supported','Basic AI suggestions','Live transcription'],                                                            cta: 'Start Free',  href: '/signup',  hot: false },
              { name: 'Basic', price: '$9.99',  period: '/mo', desc: '~10 hours of interviews',   features: ['10 credits/month','Full AI suggestions','Live transcription','Session reports','Coding support'],                                                              cta: 'Get Basic',   href: '/pricing', hot: true  },
              { name: 'Pro',   price: '$24.99', period: '/mo', desc: '~30 hours of interviews',   features: ['30 credits/month','Everything in Basic','Resume & JD matching','Priority AI responses','Multi-language support'],                                              cta: 'Go Pro',      href: '/pricing', hot: false },
            ].map((plan, i) => (
              <motion.div key={plan.name}
                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                whileHover={{ y: -6 }}
                className={`relative rounded-2xl p-6 flex flex-col ${plan.hot
                  ? 'bg-[#FF6B57]/6 border-2 border-[#FF6B57]/50 shadow-xl shadow-[#FF6B57]/15 scale-[1.03]'
                  : 'bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 shadow-sm dark:shadow-none'}`}>
                {plan.hot && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#FF6B57] to-[#ff8f57] text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg">
                    Most Popular
                  </div>
                )}
                <p className="font-bold text-gray-500 dark:text-gray-400 mb-1">{plan.name}</p>
                <div className="flex items-end gap-1 mb-1">
                  <span className="text-4xl font-black text-gray-900 dark:text-white">{plan.price}</span>
                  {plan.period && <span className="text-gray-500 text-sm mb-1.5">{plan.period}</span>}
                </div>
                <p className="text-gray-500 text-xs mb-6">{plan.desc}</p>
                <ul className="space-y-2.5 mb-8 flex-1">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <span className="text-[#7ED957] text-xs font-bold">✓</span> {f}
                    </li>
                  ))}
                </ul>
                <Link href={plan.href}
                  className={`w-full text-center py-3 rounded-xl font-bold text-sm transition-all hover:scale-[1.02] ${plan.hot
                    ? 'bg-gradient-to-r from-[#FF6B57] to-[#ff8f57] text-white shadow-lg shadow-[#FF6B57]/30'
                    : 'border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5'}`}>
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>
          <p className="text-center text-gray-600 text-sm">Also: one-time credit packs &amp; Annual Unlimited plan. <Link href="/pricing" className="text-[#FF6B57] hover:opacity-80 underline underline-offset-2">See all plans →</Link></p>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────── */}
      <AnimatedSection id="faq" className="py-24 max-w-6xl mx-auto px-6">
        <motion.div variants={fadeUp} className="text-center mb-14">
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white">Questions? Answered.</h2>
        </motion.div>
        <div className="max-w-2xl mx-auto space-y-3">
          {FAQS.map((faq, i) => (
            <motion.div key={i} variants={fadeUp} className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-2xl overflow-hidden hover:border-[#FF6B57]/25 transition-colors shadow-sm dark:shadow-none">
              <button onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors">
                <span className="font-semibold text-gray-900 dark:text-white text-sm">{faq.q}</span>
                <motion.span animate={{ rotate: faqOpen === i ? 45 : 0 }} transition={{ duration: 0.2 }}
                  className="text-gray-500 text-xl ml-4 shrink-0">+</motion.span>
              </button>
              <AnimatePresence>
                {faqOpen === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                    <p className="px-6 pb-5 text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{faq.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </AnimatedSection>

      {/* ── FINAL CTA ────────────────────────────────────── */}
      <section className="py-28 relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[700px] h-[700px] bg-[#FF6B57]/8 rounded-full blur-3xl animate-pulse-glow" />
        </div>
        <div className="relative z-10 text-center max-w-3xl mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <motion.div animate={{ y: [0, -14, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="flex justify-center mb-8">
              <Image src="/mascot.png" alt="" width={100} height={100} className="object-contain" style={{filter:'drop-shadow(0 16px 40px rgba(255,107,87,0.3))'}} />
            </motion.div>
            <h2 className="text-5xl md:text-6xl font-black mb-6 leading-tight">
              Your dream job is<br />
              <span className="bg-gradient-to-r from-[#FF6B57] via-[#ff8f57] to-[#ffb347] bg-clip-text text-transparent">one interview away.</span>
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-xl mb-10">No card. No setup. Just results.</p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/signup"
                className="bg-gradient-to-r from-[#FF6B57] to-[#ff8f57] hover:opacity-90 text-white px-10 py-4 rounded-2xl font-bold text-lg transition-all hover:scale-105 hover:shadow-2xl hover:shadow-[#FF6B57]/40 shadow-lg shadow-[#FF6B57]/25">
                Get Started Free
              </Link>
              <a href="/api/download/windows"
                className="border border-gray-300 dark:border-white/10 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:border-gray-400 dark:hover:border-white/25 hover:bg-gray-50 dark:hover:bg-white/5 px-10 py-4 rounded-2xl font-bold text-lg transition-all hover:scale-105">
                Download App
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
