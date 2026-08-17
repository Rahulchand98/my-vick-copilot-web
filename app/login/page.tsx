'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ThemeToggle from '../components/ThemeToggle';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [unverified, setUnverified] = useState(false);
  const [resendMsg, setResendMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setUnverified(false);
    setResendMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.unverified) setUnverified(true);
        throw new Error(data.error);
      }
      window.location.href = '/dashboard';
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const resendVerification = async () => {
    setResending(true);
    setResendMsg('');
    const res = await fetch('/api/auth/resend-verification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: form.email }),
    });
    const data = await res.json();
    setResendMsg(data.message || data.error || 'Sent!');
    setResending(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#050507] flex flex-col">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-white/8 bg-white dark:bg-transparent">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/mascot.png" alt="VickCopilot" width={36} height={36} className="object-contain" />
          <span className="font-black text-gray-900 dark:text-white text-lg tracking-tight">Vick<span className="text-[#FF6B57]">Copilot</span></span>
        </Link>
        <ThemeToggle />
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-black text-gray-900 dark:text-white">Welcome back</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white dark:bg-[#0a0a12] border border-gray-200 dark:border-white/8 rounded-2xl p-8 space-y-4 shadow-sm dark:shadow-none">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/50 text-red-600 dark:text-red-300 text-sm px-4 py-3 rounded-xl">
                {error}
                {unverified && (
                  <div className="mt-2 pt-2 border-t border-red-200 dark:border-red-700/50">
                    <button type="button" onClick={resendVerification} disabled={resending}
                      className="text-xs font-semibold underline underline-offset-2 disabled:opacity-50">
                      {resending ? 'Sending...' : 'Resend verification email'}
                    </button>
                    {resendMsg && <p className="text-xs mt-1">{resendMsg}</p>}
                  </div>
                )}
              </div>
            )}
            <div>
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5 block">Email</label>
              <input required type="email" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
                className="w-full bg-white dark:bg-white/[0.04] border border-gray-300 dark:border-white/10 text-gray-900 dark:text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B57]/40 focus:border-[#FF6B57]/60 placeholder-gray-400 dark:placeholder-gray-600 transition-all"
                placeholder="you@gmail.com" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Password</label>
                <Link href="/forgot-password" className="text-xs text-[#FF6B57] hover:opacity-80 transition-opacity">Forgot password?</Link>
              </div>
              <input required type="password" value={form.password} onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))}
                className="w-full bg-white dark:bg-white/[0.04] border border-gray-300 dark:border-white/10 text-gray-900 dark:text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B57]/40 focus:border-[#FF6B57]/60 placeholder-gray-400 dark:placeholder-gray-600 transition-all"
                placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-[#FF6B57] to-[#ff8f57] hover:opacity-90 text-white py-3 rounded-xl font-bold transition-all disabled:opacity-50 shadow-lg shadow-[#FF6B57]/20">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
            <p className="text-center text-gray-500 dark:text-gray-400 text-sm">
              No account?{' '}
              <Link href="/signup" className="text-[#FF6B57] hover:opacity-80 transition-opacity font-medium">Sign up</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
