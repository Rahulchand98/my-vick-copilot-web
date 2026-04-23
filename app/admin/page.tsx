'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, BarChart3, Tag, Trash2, Shield, ChevronLeft, ChevronRight, Search, Plus, X } from 'lucide-react';

interface User { id: string; email: string; name: string | null; credits: number; plan: string; planExpiresAt: string | null; isAdmin: boolean; createdAt: string; _count: { sessions: number }; }
interface PeriodStats { newUsers: number; newSessions: number; revenueCents: number; creditsGiven: number; }
interface AllTimeStats { totalUsers: number; totalSessions: number; totalRevenueCents: number; totalCreditsGiven: number; }
interface Stats { allTime: AllTimeStats; period: PeriodStats; recentUsers: User[]; }
interface Coupon { id: string; code: string; credits: number; maxUses: number | null; usedCount: number; expiresAt: string | null; createdAt: string; _count: { redemptions: number }; }

const PERIODS = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'week', label: '7 Days' },
  { key: 'month', label: '30 Days' },
  { key: 'year', label: 'Year' },
] as const;
type Period = typeof PERIODS[number]['key'];

export default function AdminPage() {
  const [tab, setTab] = useState<'overview' | 'users' | 'coupons'>('overview');
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [period, setPeriod] = useState<Period>('month');

  // Stats
  const [stats, setStats] = useState<Stats | null>(null);

  // Users
  const [users, setUsers] = useState<User[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [userPages, setUserPages] = useState(1);
  const [userTotal, setUserTotal] = useState(0);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [editCredits, setEditCredits] = useState('');
  const [editPlan, setEditPlan] = useState('');

  // Coupons
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [newCode, setNewCode] = useState('');
  const [newCredits, setNewCredits] = useState('');
  const [newMaxUses, setNewMaxUses] = useState('1');
  const [newExpires, setNewExpires] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.ok ? r.json() : null).then(u => {
      if (!u?.isAdmin) { setAuthorized(false); return; }
      setAuthorized(true);
    });
  }, []);

  useEffect(() => {
    if (!authorized) return;
    if (tab === 'overview') fetchStats();
    if (tab === 'users') fetchUsers();
    if (tab === 'coupons') fetchCoupons();
  }, [tab, authorized]);

  useEffect(() => {
    if (tab === 'overview' && authorized) fetchStats();
  }, [period]);

  useEffect(() => {
    if (tab === 'users' && authorized) fetchUsers();
  }, [userPage]);

  const fetchStats = async () => {
    setStats(null);
    const res = await fetch(`/api/admin/stats?period=${period}`);
    if (res.ok) setStats(await res.json());
  };

  const fetchUsers = async () => {
    const params = new URLSearchParams({ page: String(userPage) });
    if (userSearch) params.set('search', userSearch);
    const res = await fetch(`/api/admin/users?${params}`);
    if (res.ok) {
      const data = await res.json();
      setUsers(data.users); setUserPages(data.pages); setUserTotal(data.total);
    }
  };

  const fetchCoupons = async () => {
    const res = await fetch('/api/admin/coupons');
    if (res.ok) setCoupons(await res.json());
  };

  const handleUserSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setUserPage(1);
    fetchUsers();
  };

  const saveUser = async (id: string) => {
    await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credits: parseFloat(editCredits), plan: editPlan }),
    });
    setEditingUser(null);
    fetchUsers();
  };

  const toggleAdmin = async (id: string, current: boolean) => {
    if (!confirm(`${current ? 'Remove' : 'Grant'} admin for this user?`)) return;
    await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isAdmin: !current }),
    });
    fetchUsers();
  };

  const deleteUser = async (id: string, email: string) => {
    if (!confirm(`Delete user ${email}? This is permanent.`)) return;
    await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    fetchUsers();
  };

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponLoading(true);
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: newCode,
        credits: parseFloat(newCredits),
        maxUses: newMaxUses ? parseInt(newMaxUses) : undefined,
        expiresAt: newExpires || undefined,
      }),
    });
    const data = await res.json();
    setCouponLoading(false);
    if (!res.ok) { setCouponError(data.error); return; }
    setNewCode(''); setNewCredits(''); setNewMaxUses('1'); setNewExpires('');
    fetchCoupons();
  };

  const deleteCoupon = async (id: string, code: string) => {
    if (!confirm(`Delete coupon ${code}?`)) return;
    await fetch(`/api/admin/coupons/${id}`, { method: 'DELETE' });
    fetchCoupons();
  };

  if (authorized === null) return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] flex items-center justify-center">
      <div className="animate-spin w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full" />
    </div>
  );

  if (!authorized) return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] flex items-center justify-center">
      <div className="text-center">
        <p className="text-5xl mb-4">🚫</p>
        <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Access Denied</h1>
        <p className="text-gray-500 mb-6">You don&apos;t have admin access.</p>
        <Link href="/dashboard" className="text-violet-600 dark:text-violet-400 font-semibold hover:underline">← Back to Dashboard</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] text-gray-900 dark:text-white flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-4 border-b border-gray-200 dark:border-white/5 bg-white dark:bg-[#0a0a0f]/90 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center font-black text-xs text-white">V</div>
          <span className="font-bold text-gray-900 dark:text-white">VickCopilot</span>
          <span className="text-xs bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 font-bold px-2 py-0.5 rounded-full">ADMIN</span>
        </div>
        <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors">← Dashboard</Link>
      </nav>

      <div className="flex-1 flex">
        {/* Sidebar */}
        <aside className="w-52 border-r border-gray-200 dark:border-white/5 p-4 hidden md:flex flex-col gap-1 pt-8 bg-white dark:bg-transparent">
          {([
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'coupons', label: 'Coupons', icon: Tag },
          ] as const).map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-left w-full transition-colors ${tab === id ? 'bg-violet-50 dark:bg-white/10 text-violet-700 dark:text-white' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5'}`}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </aside>

        <main className="flex-1 p-8 overflow-y-auto">

          {/* ── OVERVIEW ── */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <h1 className="text-2xl font-black">Platform Overview</h1>
                {/* Period selector */}
                <div className="flex items-center gap-1 bg-gray-100 dark:bg-white/5 rounded-xl p-1">
                  {PERIODS.map(p => (
                    <button key={p.key} onClick={() => setPeriod(p.key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${period === p.key ? 'bg-white dark:bg-white/20 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}>
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {stats ? (
                <>
                  {/* Period stats */}
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                      {PERIODS.find(p => p.key === period)?.label} Stats
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        { label: 'New Users', value: stats.period.newUsers.toLocaleString(), color: 'text-violet-600 dark:text-violet-400' },
                        { label: 'New Sessions', value: stats.period.newSessions.toLocaleString(), color: 'text-blue-600 dark:text-blue-400' },
                        { label: 'Revenue', value: `$${(stats.period.revenueCents / 100).toFixed(2)}`, color: 'text-green-600 dark:text-green-400' },
                        { label: 'Credits Given', value: stats.period.creditsGiven.toFixed(1), color: 'text-orange-600 dark:text-orange-400' },
                      ].map(({ label, value, color }) => (
                        <div key={label} className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-2xl p-5 shadow-sm dark:shadow-none">
                          <p className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-2">{label}</p>
                          <p className={`text-3xl font-black ${color}`}>{value}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* All-time stats */}
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">All-Time Totals</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        { label: 'Total Users', value: stats.allTime.totalUsers.toLocaleString(), color: 'text-gray-900 dark:text-white' },
                        { label: 'Total Sessions', value: stats.allTime.totalSessions.toLocaleString(), color: 'text-gray-900 dark:text-white' },
                        { label: 'Total Revenue', value: `$${(stats.allTime.totalRevenueCents / 100).toFixed(2)}`, color: 'text-gray-900 dark:text-white' },
                        { label: 'Credits Given', value: stats.allTime.totalCreditsGiven.toFixed(1), color: 'text-gray-900 dark:text-white' },
                      ].map(({ label, value, color }) => (
                        <div key={label} className="bg-gray-50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/5 rounded-2xl p-5">
                          <p className="text-gray-400 text-xs font-semibold uppercase tracking-wide mb-2">{label}</p>
                          <p className={`text-2xl font-black ${color}`}>{value}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-2xl p-6 shadow-sm dark:shadow-none">
                    <h2 className="font-bold mb-4">Recent Sign-ups</h2>
                    <div className="space-y-3">
                      {stats.recentUsers.map(u => (
                        <div key={u.id} className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium">{u.email}</p>
                            <p className="text-xs text-gray-500">{u.plan} · {u.credits.toFixed(1)} cr · {new Date(u.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="animate-pulse space-y-4">
                  <div className="grid grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-gray-200 dark:bg-white/5 rounded-2xl" />)}</div>
                  <div className="grid grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-gray-100 dark:bg-white/5 rounded-2xl" />)}</div>
                </div>
              )}
            </div>
          )}

          {/* ── USERS ── */}
          {tab === 'users' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-black">Users <span className="text-gray-500 dark:text-gray-400 text-lg font-normal">({userTotal})</span></h1>
              </div>

              <form onSubmit={handleUserSearch} className="flex gap-2">
                <div className="relative flex-1 max-w-sm">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={userSearch} onChange={e => setUserSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-white dark:bg-white/5 border border-gray-300 dark:border-white/10 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500"
                    placeholder="Search by email or name..." />
                </div>
                <button type="submit" className="bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors">Search</button>
                {userSearch && <button type="button" onClick={() => { setUserSearch(''); setUserPage(1); setTimeout(fetchUsers, 0); }} className="text-gray-500 hover:text-gray-700 dark:hover:text-white px-2"><X size={15} /></button>}
              </form>

              <div className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-2xl overflow-hidden shadow-sm dark:shadow-none">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 dark:border-white/5 text-left">
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">User</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Plan</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Credits</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Sessions</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Joined</th>
                      <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-b border-gray-50 dark:border-white/5 last:border-0 hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                        <td className="px-4 py-3">
                          <p className="font-medium text-gray-900 dark:text-white truncate max-w-[180px]">{u.email}</p>
                          <p className="text-xs text-gray-500">{u.name || '—'} {u.isAdmin && <span className="text-red-500 font-bold">ADMIN</span>}</p>
                        </td>
                        <td className="px-4 py-3">
                          {editingUser === u.id ? (
                            <select value={editPlan} onChange={e => setEditPlan(e.target.value)}
                              className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-white/20 rounded-lg px-2 py-1 text-xs text-gray-900 dark:text-white focus:outline-none">
                              {['free','basic','pro','unlimited'].map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                          ) : (
                            <span className="capitalize text-gray-700 dark:text-gray-300">{u.plan}</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {editingUser === u.id ? (
                            <input type="number" value={editCredits} onChange={e => setEditCredits(e.target.value)} step="0.5"
                              className="w-20 bg-white dark:bg-gray-800 border border-gray-300 dark:border-white/20 rounded-lg px-2 py-1 text-xs text-gray-900 dark:text-white focus:outline-none" />
                          ) : (
                            <span className="font-mono text-violet-600 dark:text-violet-400">{u.credits >= 9999 ? '∞' : u.credits.toFixed(1)}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{u._count.sessions}</td>
                        <td className="px-4 py-3 text-gray-500 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            {editingUser === u.id ? (
                              <>
                                <button onClick={() => saveUser(u.id)} className="text-xs bg-green-600 hover:bg-green-500 text-white px-2.5 py-1 rounded-lg font-semibold transition-colors">Save</button>
                                <button onClick={() => setEditingUser(null)} className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-white px-1"><X size={13} /></button>
                              </>
                            ) : (
                              <button onClick={() => { setEditingUser(u.id); setEditCredits(String(u.credits)); setEditPlan(u.plan); }}
                                className="text-xs text-violet-600 dark:text-violet-400 hover:text-violet-500 font-semibold">Edit</button>
                            )}
                            <button onClick={() => toggleAdmin(u.id, u.isAdmin)}
                              className={`text-xs px-1.5 py-0.5 rounded font-semibold transition-colors ${u.isAdmin ? 'text-red-500 hover:text-red-400' : 'text-gray-400 hover:text-violet-600 dark:hover:text-violet-400'}`}
                              title={u.isAdmin ? 'Remove admin' : 'Make admin'}>
                              <Shield size={12} />
                            </button>
                            <button onClick={() => deleteUser(u.id, u.email)} className="text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={13} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {userPages > 1 && (
                <div className="flex items-center justify-center gap-3">
                  <button onClick={() => setUserPage(p => Math.max(1, p - 1))} disabled={userPage === 1}
                    className="text-gray-500 hover:text-gray-900 dark:hover:text-white disabled:opacity-30"><ChevronLeft size={16} /></button>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Page {userPage} of {userPages}</span>
                  <button onClick={() => setUserPage(p => Math.min(userPages, p + 1))} disabled={userPage === userPages}
                    className="text-gray-500 hover:text-gray-900 dark:hover:text-white disabled:opacity-30"><ChevronRight size={16} /></button>
                </div>
              )}
            </div>
          )}

          {/* ── COUPONS ── */}
          {tab === 'coupons' && (
            <div className="space-y-6">
              <h1 className="text-2xl font-black">Coupons</h1>

              {/* Create form */}
              <div className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-2xl p-6 shadow-sm dark:shadow-none">
                <h2 className="font-bold mb-4 flex items-center gap-2"><Plus size={16} className="text-violet-600 dark:text-violet-400" /> Create Coupon</h2>
                <form onSubmit={createCoupon} className="grid md:grid-cols-4 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Code *</label>
                    <input value={newCode} onChange={e => setNewCode(e.target.value.toUpperCase())} required
                      className="w-full bg-gray-50 dark:bg-white/5 border border-gray-300 dark:border-white/10 rounded-xl px-3 py-2 text-sm font-mono text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500 uppercase"
                      placeholder="WELCOME10" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Credits *</label>
                    <input type="number" value={newCredits} onChange={e => setNewCredits(e.target.value)} required min="0.5" step="0.5"
                      className="w-full bg-gray-50 dark:bg-white/5 border border-gray-300 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500"
                      placeholder="e.g. 5" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Max Uses <span className="text-violet-500 normal-case font-normal">(1 = single use)</span></label>
                    <input type="number" value={newMaxUses} onChange={e => setNewMaxUses(e.target.value)} min="1"
                      className="w-full bg-gray-50 dark:bg-white/5 border border-gray-300 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500"
                      placeholder="1" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Expires</label>
                    <input type="date" value={newExpires} onChange={e => setNewExpires(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-white/5 border border-gray-300 dark:border-white/10 rounded-xl px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-violet-500" />
                  </div>
                  <div className="md:col-span-4 flex items-center gap-3">
                    <button type="submit" disabled={couponLoading}
                      className="bg-violet-600 hover:bg-violet-500 text-white px-5 py-2 rounded-xl font-semibold text-sm transition-colors disabled:opacity-50">
                      {couponLoading ? 'Creating...' : 'Create Coupon'}
                    </button>
                    {couponError && <p className="text-red-500 dark:text-red-400 text-sm">{couponError}</p>}
                  </div>
                </form>
              </div>

              {/* Coupon list */}
              <div className="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/8 rounded-2xl overflow-hidden shadow-sm dark:shadow-none">
                {coupons.length === 0 ? (
                  <p className="text-center text-gray-500 py-12">No coupons yet. Create one above.</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-white/5 text-left">
                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Code</th>
                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Credits</th>
                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Uses</th>
                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Expires</th>
                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Created</th>
                        <th className="px-4 py-3"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {coupons.map(c => {
                        const expired = c.expiresAt && new Date(c.expiresAt) < new Date();
                        const maxed = c.maxUses !== null && c.usedCount >= c.maxUses;
                        return (
                          <tr key={c.id} className={`border-b border-gray-50 dark:border-white/5 last:border-0 ${expired || maxed ? 'opacity-50' : ''}`}>
                            <td className="px-4 py-3 font-mono font-bold text-gray-900 dark:text-white">
                              {c.code}
                              {expired && <span className="ml-2 text-xs text-red-500 font-sans font-normal">expired</span>}
                              {maxed && <span className="ml-2 text-xs text-orange-500 font-sans font-normal">maxed</span>}
                            </td>
                            <td className="px-4 py-3 text-violet-600 dark:text-violet-400 font-bold">+{c.credits} cr</td>
                            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                              {c.usedCount} / {c.maxUses ?? '∞'}
                            </td>
                            <td className="px-4 py-3 text-gray-500 text-xs">
                              {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : '—'}
                            </td>
                            <td className="px-4 py-3 text-gray-500 text-xs">{new Date(c.createdAt).toLocaleDateString()}</td>
                            <td className="px-4 py-3">
                              <button onClick={() => deleteCoupon(c.id, c.code)} className="text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
