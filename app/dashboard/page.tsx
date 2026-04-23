'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { CreditCard, Clock, LogOut, Download, CheckCircle, ChevronDown, ChevronUp, Trash2, FileText, Plus, Rocket, Sparkles, X, Mic } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

interface User { id: string; email: string; name: string | null; credits: number; plan: string; planExpiresAt: string | null; freeTrialUsedAt: string | null; isAdmin?: boolean; }
interface QA { question: string; answer: string; }
interface Session { id: string; startedAt: string; durationMin: number | null; creditsUsed: number | null; jobTitle: string | null; transcript: QA[] | null; }
interface SavedResume { id: string; name: string; createdAt: string; }

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [savedResumes, setSavedResumes] = useState<SavedResume[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [tab, setTab] = useState<'overview' | 'sessions' | 'resumes' | 'download'>('overview');
  const [couponCode, setCouponCode] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [analysisModal, setAnalysisModal] = useState<{ sessionId: string; jobTitle: string | null } | null>(null);
  const [analysisText, setAnalysisText] = useState('');
  const [analysisLoading, setAnalysisLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/me').then(r => r.ok ? r.json() : null),
      fetch('/api/session/history').then(r => r.ok ? r.json() : []),
      fetch('/api/resumes').then(r => r.ok ? r.json() : []),
    ]).then(([u, s, r]) => {
      if (!u) { window.location.href = '/login'; return; }
      setUser(u); setSessions(s || []); setSavedResumes(r || []);
      setLoading(false);
    });
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
  };

  const handleDeleteSession = async (id: string) => {
    if (!confirm('Delete this session?')) return;
    setDeleting(id);
    await fetch('/api/session/delete', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: id }) });
    setSessions(s => s.filter(x => x.id !== id));
    setDeleting(null);
  };

  const handleDeleteResume = async (id: string) => {
    if (!confirm('Delete this saved resume?')) return;
    await fetch('/api/resumes', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    setSavedResumes(r => r.filter(x => x.id !== id));
  };

  const downloadTranscript = (s: Session) => {
    const qa = s.transcript ?? [];
    const lines = [`Session: ${s.jobTitle || 'Interview'}`, `Date: ${new Date(s.startedAt).toLocaleDateString()}`, `Duration: ${s.durationMin ?? 0} min | Credits: ${s.creditsUsed ?? 0}`, '', ...qa.flatMap((item, i) => [`Q${i + 1}: ${item.question}`, `A: ${item.answer}`, ''])];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }));
    a.download = `session-${s.id.slice(0, 8)}.txt`; a.click();
  };

  const redeemCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setCouponLoading(true); setCouponMsg(null);
    const res = await fetch('/api/coupons/redeem', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: couponCode }),
    });
    const data = await res.json();
    setCouponLoading(false);
    if (res.ok) {
      setCouponMsg({ text: `✅ +${data.creditsAdded} credits added! New balance: ${data.newBalance.toFixed(1)}`, ok: true });
      setCouponCode('');
      setUser(u => u ? { ...u, credits: data.newBalance } : u);
    } else {
      setCouponMsg({ text: data.error, ok: false });
    }
  };

  const openAnalysis = async (s: Session) => {
    setAnalysisModal({ sessionId: s.id, jobTitle: s.jobTitle });
    setAnalysisText('');
    setAnalysisLoading(true);
    const res = await fetch('/api/session/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: s.id }),
    });
    const data = await res.json();
    setAnalysisLoading(false);
    setAnalysisText(res.ok ? data.analysis : data.error || 'Failed to analyze session.');
  };

  const isUnlimited = (user?.credits ?? 0) >= 9999;
  const trialAvailable = user && (!user.freeTrialUsedAt || Date.now() - new Date(user.freeTrialUsedAt).getTime() > 3 * 60 * 60 * 1000);

  if (loading) return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] flex items-center justify-center">
      <div className="animate-spin w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] text-gray-900 dark:text-white flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-4 border-b border-gray-200 dark:border-white/5 sticky top-0 bg-white/90 dark:bg-[#0a0a0f]/90 backdrop-blur z-10">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/mascot.png" alt="VickCopilot" width={52} height={52} className="object-contain" />
          <span className="font-bold text-gray-900 dark:text-white">VickCopilot</span>
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-gray-500 dark:text-gray-500 text-sm hidden md:block">{user?.email}</span>
          <ThemeToggle />
          {user?.isAdmin && (
            <Link href="/admin" className="text-xs bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 font-bold px-2.5 py-1 rounded-full hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors">Admin</Link>
          )}
          <button onClick={handleLogout} className="flex items-center gap-1.5 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white text-sm transition-colors">
            <LogOut size={14} /> Logout
          </button>
        </div>
      </nav>

      <div className="flex-1 flex">
        {/* Sidebar */}
        <aside className="w-56 border-r border-gray-200 dark:border-white/5 p-4 hidden md:flex flex-col gap-1 pt-8 bg-white dark:bg-transparent">
          <Link href="/launch" className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-violet-600/10 dark:bg-violet-600/20 border border-violet-200 dark:border-violet-500/30 text-violet-700 dark:text-violet-300 text-sm font-semibold mb-2">
            <Rocket size={15} /> Launch Copilot
          </Link>
          <button onClick={() => setTab('overview')} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-left w-full transition-colors ${tab === 'overview' ? 'bg-violet-50 dark:bg-white/10 text-violet-700 dark:text-white' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5'}`}>
            <Mic size={15} /> Overview
          </button>
          <button onClick={() => setTab('sessions')} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-left w-full transition-colors ${tab === 'sessions' ? 'bg-violet-50 dark:bg-white/10 text-violet-700 dark:text-white' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5'}`}>
            <Clock size={15} /> Session History
          </button>
          <button onClick={() => setTab('resumes')} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-left w-full transition-colors ${tab === 'resumes' ? 'bg-violet-50 dark:bg-white/10 text-violet-700 dark:text-white' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5'}`}>
            <FileText size={15} /> Saved Resumes
          </button>
          <Link href="/pricing" className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-left w-full transition-colors text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5">
            <CreditCard size={15} /> Buy Credits
          </Link>
          <button onClick={() => setTab('download')} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-left w-full transition-colors ${tab === 'download' ? 'bg-violet-50 dark:bg-white/10 text-violet-700 dark:text-white' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5'}`}>
            <Download size={15} /> Download App
          </button>
        </aside>

        {/* Main */}
        <main className="flex-1 p-8 overflow-y-auto">
          {typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('success') && (
            <div className="flex items-center gap-3 bg-green-50 dark:bg-green-900/20 border border-green-300 dark:border-green-700/50 text-green-700 dark:text-green-300 px-5 py-4 rounded-xl mb-6">
              <CheckCircle size={16} /> Payment successful! Credits added.
            </div>
          )}

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-2xl p-5 shadow-sm dark:shadow-none">
              <p className="text-gray-500 dark:text-gray-500 text-xs font-semibold uppercase tracking-wide mb-2">Credits</p>
              <p className="text-3xl font-black text-violet-600 dark:text-violet-400">{isUnlimited ? '∞' : user?.credits.toFixed(1)}</p>
              <p className="text-gray-500 text-xs mt-1">{isUnlimited ? 'Unlimited' : `~${((user?.credits ?? 0) * 60).toFixed(0)} min`}</p>
            </div>
            <div className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-2xl p-5 shadow-sm dark:shadow-none">
              <p className="text-gray-500 dark:text-gray-500 text-xs font-semibold uppercase tracking-wide mb-2">Plan</p>
              <p className="text-xl font-black text-gray-900 dark:text-white capitalize">{user?.plan ?? 'Free'}</p>
              {user?.planExpiresAt && <p className="text-gray-500 text-xs mt-1">Renews {new Date(user.planExpiresAt).toLocaleDateString()}</p>}
            </div>
            <div className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-2xl p-5 shadow-sm dark:shadow-none">
              <p className="text-gray-500 dark:text-gray-500 text-xs font-semibold uppercase tracking-wide mb-2">Sessions</p>
              <p className="text-3xl font-black text-gray-900 dark:text-white">{sessions.length}</p>
            </div>
            <div className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-2xl p-5 shadow-sm dark:shadow-none">
              <p className="text-gray-500 dark:text-gray-500 text-xs font-semibold uppercase tracking-wide mb-2">Free Trial</p>
              <p className="text-sm font-bold text-gray-900 dark:text-white">{trialAvailable ? '✅ Available' : '⏳ Used'}</p>
              <p className="text-gray-500 text-xs mt-1">Refills every 3h</p>
            </div>
          </div>

          {/* Launch CTA */}
          <div className="bg-gradient-to-r from-violet-50 dark:from-violet-900/30 to-indigo-50 dark:to-indigo-900/30 border border-violet-200 dark:border-violet-500/20 rounded-2xl p-6 mb-8 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-1">Ready for your next interview?</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">Paste your JD and resume to launch the copilot — or open it from the app.</p>
            </div>
            <div className="flex gap-3 shrink-0">
              <Link href="/launch" className="bg-violet-600 hover:bg-violet-500 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors flex items-center gap-2">
                <Rocket size={15} /> Launch Copilot
              </Link>
              <a href={process.env.NEXT_PUBLIC_DOWNLOAD_URL || 'https://github.com/prahulchand98-eng/vick-copilot-app/releases/latest'} target="_blank" rel="noopener noreferrer" className="border border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20 text-gray-700 dark:text-gray-300 px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors flex items-center gap-2">
                <Download size={15} /> Download App
              </a>
            </div>
          </div>

          {/* Tab: Overview */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black mb-1 text-gray-900 dark:text-white">Welcome back{user?.name ? `, ${user.name}` : ''}! 👋</h2>
                <p className="text-gray-500 dark:text-gray-500 text-sm">Here&apos;s your account at a glance.</p>
              </div>
              <div className="grid md:grid-cols-2 gap-5">
                <div className="bg-gradient-to-br from-violet-50 dark:from-violet-900/30 to-indigo-50 dark:to-indigo-900/30 border border-violet-200 dark:border-violet-500/20 rounded-2xl p-6">
                  <p className="text-xs font-semibold text-violet-600 dark:text-violet-400 uppercase tracking-wide mb-3">Credits</p>
                  <p className="text-5xl font-black text-gray-900 dark:text-white mb-1">{isUnlimited ? '∞' : user?.credits.toFixed(1)}</p>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{isUnlimited ? 'Unlimited plan active' : `About ${((user?.credits ?? 0) * 60).toFixed(0)} minutes of interviews`}</p>
                  <Link href="/pricing" className="text-xs text-violet-600 dark:text-violet-400 hover:text-violet-500 dark:hover:text-violet-300 font-semibold">Buy more credits →</Link>
                </div>
                <div className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-2xl p-6 shadow-sm dark:shadow-none">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">Free Trial</p>
                  <p className="text-2xl font-black text-gray-900 dark:text-white mb-1">{trialAvailable ? '✅ Available' : '⏳ Used'}</p>
                  <p className="text-gray-500 dark:text-gray-500 text-sm mb-4">5 minutes free · Refreshes every 3 hours</p>
                  <Link href="/launch" className="text-xs text-violet-600 dark:text-violet-400 hover:text-violet-500 dark:hover:text-violet-300 font-semibold">Launch now →</Link>
                </div>
              </div>
              {/* Coupon Redemption */}
              <div className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-2xl p-6 shadow-sm dark:shadow-none">
                <h3 className="font-bold text-gray-900 dark:text-white mb-1">Redeem Coupon</h3>
                <p className="text-gray-500 text-xs mb-4">Have a coupon code? Enter it below to add credits to your account.</p>
                <form onSubmit={redeemCoupon} className="flex gap-2">
                  <input value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())}
                    className="flex-1 bg-gray-50 dark:bg-white/5 border border-gray-300 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm font-mono text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500 uppercase"
                    placeholder="ENTER CODE" />
                  <button type="submit" disabled={couponLoading || !couponCode.trim()}
                    className="bg-violet-600 hover:bg-violet-500 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors disabled:opacity-50">
                    {couponLoading ? '...' : 'Redeem'}
                  </button>
                </form>
                {couponMsg && (
                  <p className={`mt-2 text-sm font-medium ${couponMsg.ok ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                    {couponMsg.text}
                  </p>
                )}
              </div>

              <div className="bg-gray-50 dark:bg-white/[0.02] border border-gray-100 dark:border-white/5 rounded-2xl p-5 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">{sessions.length} session{sessions.length !== 1 ? 's' : ''} recorded</p>
                  <p className="text-gray-500 text-xs mt-0.5">View full history, transcripts and interview analysis</p>
                </div>
                <button onClick={() => setTab('sessions')} className="text-sm text-violet-600 dark:text-violet-400 font-semibold hover:text-violet-500 shrink-0">
                  View History →
                </button>
              </div>
            </div>
          )}

          {/* Tab: Sessions */}
          {tab === 'sessions' && (
            <div>
              <h2 className="font-bold text-lg mb-4 flex items-center gap-2 text-gray-900 dark:text-white"><Clock size={16} className="text-violet-600 dark:text-violet-400" /> Session History</h2>
              {sessions.length === 0 ? (
                <div className="bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/5 rounded-2xl p-12 text-center text-gray-500 shadow-sm dark:shadow-none">
                  <Mic size={28} className="mx-auto mb-3 text-gray-400 dark:text-gray-700" />
                  <p>No sessions yet. Launch the copilot to get started!</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {sessions.map(s => {
                    const qa: QA[] = Array.isArray(s.transcript) ? s.transcript : [];
                    const isOpen = expanded === s.id;
                    return (
                      <div key={s.id} className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-xl overflow-hidden shadow-sm dark:shadow-none">
                        <div className="px-5 py-4 flex items-center gap-4">
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{s.jobTitle || 'Interview Session'}</p>
                            <p className="text-gray-500 text-xs mt-0.5">
                              {new Date(s.startedAt).toLocaleDateString()} · {s.durationMin ? `${s.durationMin} min` : 'In progress'} · {qa.length} Q&As
                            </p>
                          </div>
                          <span className="text-violet-600 dark:text-violet-400 font-bold text-sm shrink-0">{s.creditsUsed != null ? `${s.creditsUsed} cr` : '—'}</span>
                          <div className="flex items-center gap-2 shrink-0">
                            {qa.length > 0 && (
                              <button onClick={() => openAnalysis(s)} title="How did the interview go?" className="flex items-center gap-1 text-xs text-violet-600 dark:text-violet-400 hover:text-violet-500 font-semibold transition-colors border border-violet-200 dark:border-violet-500/30 px-2 py-0.5 rounded-lg">
                                <Sparkles size={11} /> Analysis
                              </button>
                            )}
                            {qa.length > 0 && <button onClick={() => downloadTranscript(s)} className="text-gray-400 hover:text-gray-700 dark:text-gray-600 dark:hover:text-white transition-colors"><Download size={14} /></button>}
                            <button onClick={() => handleDeleteSession(s.id)} disabled={deleting === s.id} className="text-gray-400 hover:text-red-500 dark:text-gray-700 dark:hover:text-red-400 transition-colors disabled:opacity-50"><Trash2 size={14} /></button>
                            {qa.length > 0 && <button onClick={() => setExpanded(isOpen ? null : s.id)} className="text-gray-400 hover:text-gray-700 dark:text-gray-500 dark:hover:text-white transition-colors">{isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}</button>}
                          </div>
                        </div>
                        {isOpen && qa.length > 0 && (
                          <div className="border-t border-gray-100 dark:border-white/5 px-5 py-4 space-y-5 max-h-96 overflow-y-auto bg-gray-50 dark:bg-white/[0.02]">
                            {qa.map((item, i) => (
                              <div key={i}>
                                <p className="text-xs font-bold text-violet-600 dark:text-violet-400 mb-1">Q{i + 1}</p>
                                <p className="text-sm text-gray-800 dark:text-gray-200 mb-2">{item.question}</p>
                                <p className="text-xs font-bold text-green-600 dark:text-green-400 mb-1">Answer</p>
                                <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{item.answer}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Tab: Saved Resumes */}
          {tab === 'resumes' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg flex items-center gap-2 text-gray-900 dark:text-white"><FileText size={16} className="text-violet-600 dark:text-violet-400" /> Saved Resumes</h2>
                <Link href="/launch" className="flex items-center gap-1.5 text-violet-600 dark:text-violet-400 hover:text-violet-500 dark:hover:text-violet-300 text-sm font-semibold transition-colors">
                  <Plus size={14} /> Add from Launch
                </Link>
              </div>
              {savedResumes.length === 0 ? (
                <div className="bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/5 rounded-2xl p-12 text-center text-gray-500 shadow-sm dark:shadow-none">
                  <FileText size={28} className="mx-auto mb-3 text-gray-400 dark:text-gray-700" />
                  <p>No saved resumes. Go to Launch Copilot and save your resume there.</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-3">
                  {savedResumes.map(r => (
                    <div key={r.id} className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-xl px-5 py-4 flex items-center justify-between gap-3 shadow-sm dark:shadow-none">
                      <div>
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">{r.name}</p>
                        <p className="text-gray-500 text-xs mt-0.5">Saved {new Date(r.createdAt).toLocaleDateString()}</p>
                      </div>
                      <button onClick={() => handleDeleteResume(r.id)} className="text-gray-400 hover:text-red-500 dark:text-gray-700 dark:hover:text-red-400 transition-colors shrink-0"><Trash2 size={14} /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {/* Tab: Download */}
          {tab === 'download' && (
            <div>
              <h2 className="font-bold text-lg mb-1 flex items-center gap-2 text-gray-900 dark:text-white"><Download size={16} className="text-violet-600 dark:text-violet-400" /> Download App</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">Install the VickCopilot desktop app to use the real-time interview copilot.</p>
              <div className="grid md:grid-cols-2 gap-5">
                {/* Windows */}
                <div className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-2xl p-6 shadow-sm dark:shadow-none flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-xl">🪟</div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">Windows</p>
                      <p className="text-xs text-gray-500">Windows 10 / 11 · x64</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Installer (.exe) with NSIS setup wizard, or portable version — no install required.</p>
                  <a href="/api/download/windows"
                    className="mt-auto w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-bold text-sm text-center transition-colors flex items-center justify-center gap-2">
                    <Download size={15} /> Download for Windows
                  </a>
                </div>

                {/* Mac */}
                <div className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-2xl p-6 shadow-sm dark:shadow-none flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-xl">🍎</div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">macOS</p>
                      <p className="text-xs text-gray-500">macOS 12+ · Intel & Apple Silicon</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">DMG installer supporting both Intel (x64) and Apple Silicon (arm64) Macs.</p>
                  <div className="mt-auto flex flex-col gap-2">
                    <a href="/api/download/mac?arch=arm64"
                      className="w-full bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-black py-2.5 rounded-xl font-bold text-sm text-center transition-colors flex items-center justify-center gap-2">
                      <Download size={15} /> Apple Silicon (M1/M2/M3)
                    </a>
                    <a href="/api/download/mac?arch=x64"
                      className="w-full border border-gray-300 dark:border-white/20 hover:bg-gray-50 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300 py-2.5 rounded-xl font-bold text-sm text-center transition-colors flex items-center justify-center gap-2">
                      <Download size={15} /> Intel (x64)
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/40 rounded-xl px-4 py-3 text-xs text-amber-800 dark:text-amber-300">
                <strong>Note:</strong> You need the desktop app installed to use the real-time copilot. The website is used to manage your account, credits, and session history.
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Analysis Modal */}
      {analysisModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setAnalysisModal(null)}>
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10">
              <div>
                <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2"><Sparkles size={16} className="text-violet-600 dark:text-violet-400" /> Interview Analysis</h2>
                {analysisModal.jobTitle && <p className="text-xs text-gray-500 mt-0.5">{analysisModal.jobTitle}</p>}
              </div>
              <button onClick={() => setAnalysisModal(null)} className="text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors"><X size={18} /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {analysisLoading ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <div className="animate-spin w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full" />
                  <p className="text-gray-500 text-sm">Analyzing your interview performance...</p>
                </div>
              ) : (
                <div className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-wrap font-sans">
                  {analysisText}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
