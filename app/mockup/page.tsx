'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Zap, ChevronRight, Monitor, Shield, Star } from 'lucide-react';
import Footer from '../components/Footer';
import ThemeToggle from '../components/ThemeToggle';

const transcriptLines = [
  { speaker: 'Interviewer', text: 'Can you walk me through a time you had to debug a production issue under pressure?', delay: 0 },
  { speaker: 'You', text: 'Sure. Last quarter we had a memory leak in our Node.js service...', delay: 2000 },
  { speaker: 'Interviewer', text: 'How did you identify the root cause?', delay: 5000 },
  { speaker: 'You', text: "We used heap snapshots in Chrome DevTools and noticed...", delay: 7000 },
];

const suggestions = [
  { tag: 'STAR Method', text: 'Mention the Situation → Task → Action → Result structure to make your answer crisp.' },
  { tag: 'Highlight Impact', text: 'Quantify: "reduced P99 latency by 40%" lands better than "fixed the slow query".' },
  { tag: 'Follow-up Ready', text: 'They may ask about monitoring. Mention Datadog/Grafana if you used them.' },
  { tag: 'Tone Check', text: 'You sound confident. Keep it conversational — avoid memorized-script cadence.' },
];

const features = [
  { icon: Mic, title: 'Invisible to interviewers', desc: 'Runs outside your screen share. Your interviewer sees nothing — you see everything.', color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-100 dark:bg-violet-500/10' },
  { icon: Zap, title: 'Real-time AI suggestions', desc: 'Answers appear within seconds of a question. Never scramble for words again.', color: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-100 dark:bg-cyan-500/10' },
  { icon: Monitor, title: 'Live transcript', desc: 'Everything said in the call is transcribed instantly — scroll back anytime.', color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-100 dark:bg-indigo-500/10' },
  { icon: Shield, title: 'Zero data retention', desc: 'Sessions are ephemeral. Nothing is stored after you close the app.', color: 'text-green-600 dark:text-green-400', bg: 'bg-green-100 dark:bg-green-500/10' },
];

const steps = [
  { num: '01', title: 'Sign up & download', desc: 'Create a free account, download the app for Windows or Mac.' },
  { num: '02', title: 'Paste JD + resume', desc: 'Give VickCopilot context about the role — it tailors answers to the job.' },
  { num: '03', title: 'Launch before your call', desc: 'Click Launch Copilot. The app listens in the background.' },
  { num: '04', title: 'Ace the interview', desc: 'AI suggestions appear as the interviewer speaks. You stay in flow.' },
];

function LiveMockup() {
  const [shownLines, setShownLines] = useState(0);
  const [activeSuggestion, setActiveSuggestion] = useState(0);
  const [dots, setDots] = useState('');

  useEffect(() => {
    const timers = transcriptLines.map((line, i) => setTimeout(() => setShownLines(i + 1), line.delay + 500));
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setActiveSuggestion(s => (s + 1) % suggestions.length), 3500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setDots(d => d.length >= 3 ? '' : d + '.'), 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full max-w-4xl mx-auto">
      <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 to-indigo-600/20 blur-3xl rounded-3xl" />
      <div className="relative rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#0c0c14] overflow-hidden shadow-2xl shadow-violet-200/60 dark:shadow-none">
        {/* Title bar */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-[#080810]">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-400/70" />
            <div className="w-3 h-3 rounded-full bg-yellow-400/70" />
            <div className="w-3 h-3 rounded-full bg-green-400/70" />
          </div>
          <div className="flex-1 mx-4 bg-gray-100 dark:bg-white/5 rounded-md px-3 py-1 text-center">
            <span className="text-xs text-gray-500 dark:text-gray-500">VickCopilot — Senior Software Engineer @ Google</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 dark:bg-green-400 animate-pulse" />
            Live
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-0">
          {/* Transcript panel */}
          <div className="p-6 border-r border-gray-100 dark:border-white/5">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">Live Transcript</p>
            <div className="space-y-4 min-h-[200px]">
              {transcriptLines.slice(0, shownLines).map((line, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
                  <p className={`text-xs font-bold mb-1 ${line.speaker === 'You' ? 'text-violet-600 dark:text-violet-400' : 'text-gray-400 dark:text-gray-500'}`}>{line.speaker}</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{line.text}</p>
                </motion.div>
              ))}
              {shownLines < transcriptLines.length && (
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, delay: i * 0.2, repeat: Infinity }} />
                    ))}
                  </div>
                  <span className="text-xs text-gray-400 dark:text-gray-600">Listening{dots}</span>
                </div>
              )}
            </div>
          </div>

          {/* Suggestions panel */}
          <div className="p-6 bg-gray-50 dark:bg-[#0a0a12]">
            <div className="flex items-center gap-2 mb-4">
              <Zap size={12} className="text-violet-600 dark:text-violet-400" />
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">AI Suggestions</p>
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={activeSuggestion} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }}
                className="bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 rounded-xl p-4 mb-4">
                <span className="inline-block text-[10px] font-bold text-violet-700 dark:text-violet-400 bg-violet-100 dark:bg-violet-500/20 px-2 py-0.5 rounded-full mb-2">{suggestions[activeSuggestion].tag}</span>
                <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">{suggestions[activeSuggestion].text}</p>
              </motion.div>
            </AnimatePresence>
            <div className="space-y-2">
              {suggestions.map((s, i) => (
                <button key={i} onClick={() => setActiveSuggestion(i)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${activeSuggestion === i ? 'bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300' : 'text-gray-500 dark:text-gray-600 hover:text-gray-700 dark:hover:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'}`}>
                  {s.tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-[#080810]">
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-600">
            <Mic size={11} className="text-green-500 dark:text-green-400" /> Capturing system audio
          </div>
          <div className="text-xs text-gray-400 dark:text-gray-700">Session: 14m 32s</div>
          <div className="text-xs text-violet-600 dark:text-violet-500">Pro Plan · Unlimited</div>
        </div>
      </div>
    </div>
  );
}

export default function MockupPage() {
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
          <Link href="/pricing" className="hover:text-gray-900 dark:hover:text-white transition-colors">Pricing</Link>
          <Link href="/mockup" className="text-gray-900 dark:text-white font-semibold">Live Demo</Link>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/login" className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors hidden md:block px-2">Sign in</Link>
          <Link href="/signup" className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:from-violet-500 hover:to-indigo-500 transition-all">Get Started</Link>
        </div>
      </nav>

      <main className="pt-32 pb-24 px-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 bg-green-100 dark:bg-green-500/10 border border-green-300 dark:border-green-500/20 rounded-full px-4 py-1.5 text-xs font-semibold text-green-700 dark:text-green-400 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 dark:bg-green-400 animate-pulse" />
            Interactive preview — no account needed
          </div>
          <h1 className="text-5xl font-black mb-4 leading-tight text-gray-900 dark:text-white">
            See VickCopilot{' '}
            <span className="bg-gradient-to-r from-violet-600 to-cyan-500 bg-clip-text text-transparent">in action</span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">This is what you see during your interview — a live transcript on the left, AI coaching on the right. Your interviewer sees nothing.</p>
        </motion.div>

        {/* Live mockup */}
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }} className="mb-24">
          <LiveMockup />
        </motion.div>

        {/* Features */}
        <div className="max-w-5xl mx-auto mb-24">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">Built for the real interview</h2>
            <p className="text-gray-500">Every detail designed to give you an unfair advantage.</p>
          </motion.div>
          <div className="grid md:grid-cols-2 gap-5">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.1 }} whileHover={{ scale: 1.02 }}
                  className="flex gap-4 p-6 rounded-2xl border border-gray-200 dark:border-white/5 bg-white dark:bg-white/[0.02] shadow-sm dark:shadow-none">
                  <div className={`w-10 h-10 rounded-xl ${f.bg} flex items-center justify-center shrink-0`}>
                    <Icon size={18} className={f.color} />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white mb-1">{f.title}</p>
                    <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* How it works */}
        <div className="max-w-4xl mx-auto mb-24">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">Up in 3 minutes flat</h2>
            <p className="text-gray-500">No complex setup. No browser extension. Just download and go.</p>
          </motion.div>
          <div className="grid md:grid-cols-4 gap-6">
            {steps.map((step, i) => (
              <motion.div key={step.num} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.1 }} className="text-center">
                <div className="w-12 h-12 rounded-2xl bg-violet-100 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 flex items-center justify-center text-violet-700 dark:text-violet-400 font-black text-sm mx-auto mb-4">{step.num}</div>
                <p className="font-bold text-gray-900 dark:text-white text-sm mb-2">{step.title}</p>
                <p className="text-xs text-gray-500 leading-relaxed">{step.desc}</p>
                {i < steps.length - 1 && <ChevronRight size={16} className="text-gray-300 dark:text-gray-700 mx-auto mt-4 hidden md:block" />}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Social proof */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-4xl mx-auto grid md:grid-cols-3 gap-5 mb-24">
          {[
            { quote: 'I went from blanking on system design questions to confidently walking through the whole architecture. Got the Google offer.', name: 'Arjun S.', role: 'SWE @ Google' },
            { quote: "The real-time suggestions are insane. It's like having a senior engineer whispering in your ear.", name: 'Maya R.', role: 'PM @ Meta' },
            { quote: 'Used it for 3 FAANG loops. Passed all of them. The behavioral coaching alone is worth the price.', name: 'Jason L.', role: 'SWE @ Amazon' },
          ].map((t, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.1 }}
              className="p-6 rounded-2xl border border-gray-200 dark:border-white/5 bg-white dark:bg-white/[0.02] shadow-sm dark:shadow-none">
              <div className="flex gap-0.5 mb-4">{[...Array(5)].map((_, j) => <Star key={j} size={12} className="text-amber-400 fill-amber-400" />)}</div>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4">&ldquo;{t.quote}&rdquo;</p>
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">{t.name}</p>
                <p className="text-xs text-gray-500">{t.role}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="max-w-2xl mx-auto text-center">
          <div className="relative rounded-3xl border border-violet-200 dark:border-violet-500/20 bg-gradient-to-br from-violet-50 dark:from-violet-900/20 to-indigo-50 dark:to-indigo-900/20 p-12 overflow-hidden shadow-xl dark:shadow-none">
            <div className="relative">
              <p className="text-4xl mb-4">🎯</p>
              <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-3">Your next interview is close.</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-8">Don&apos;t wing it. Download VickCopilot and walk in with an AI copilot by your side.</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/signup" className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-8 py-4 rounded-xl font-bold transition-all">Start Free — No Card Needed</Link>
                <Link href="/pricing" className="border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:border-gray-300 dark:hover:border-white/20 px-8 py-4 rounded-xl font-semibold transition-all">View Pricing</Link>
              </div>
            </div>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
