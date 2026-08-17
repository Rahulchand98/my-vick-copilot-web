'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ThemeToggle from '../components/ThemeToggle';

export default function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setDone(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#050507] flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <div className="text-5xl mb-4">📬</div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Check your inbox</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
            We sent a verification link to{' '}
            <span className="font-semibold text-gray-700 dark:text-gray-200">{form.email}</span>.
            Click it to activate your account.
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            Didn&apos;t receive it? Check your spam folder or{' '}
            <Link href="/login" className="text-[#FF6B57] hover:opacity-80 underline">go to login</Link> to resend.
          </p>
        </div>
      </div>
    );
  }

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
            <h1 className="text-2xl font-black text-gray-900 dark:text-white">Create your account</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Start acing interviews today</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white dark:bg-[#0a0a12] border border-gray-200 dark:border-white/8 rounded-2xl p-8 space-y-4 shadow-sm dark:shadow-none">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/50 text-red-600 dark:text-red-300 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}
            <div>
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5 block">Name <span className="text-gray-400 dark:text-gray-600 font-normal">(optional)</span></label>
              <input type="text" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full bg-white dark:bg-white/[0.04] border border-gray-300 dark:border-white/10 text-gray-900 dark:text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B57]/40 focus:border-[#FF6B57]/60 placeholder-gray-400 dark:placeholder-gray-600 transition-all"
                placeholder="Your name" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5 block">Email</label>
              <input required type="email" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
                className="w-full bg-white dark:bg-white/[0.04] border border-gray-300 dark:border-white/10 text-gray-900 dark:text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B57]/40 focus:border-[#FF6B57]/60 placeholder-gray-400 dark:placeholder-gray-600 transition-all"
                placeholder="you@gmail.com" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5 block">Password</label>
              <input required type="password" value={form.password} onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))}
                className="w-full bg-white dark:bg-white/[0.04] border border-gray-300 dark:border-white/10 text-gray-900 dark:text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B57]/40 focus:border-[#FF6B57]/60 placeholder-gray-400 dark:placeholder-gray-600 transition-all"
                placeholder="Min. 8 characters" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-[#FF6B57] to-[#ff8f57] hover:opacity-90 text-white py-3 rounded-xl font-bold transition-all disabled:opacity-50 shadow-lg shadow-[#FF6B57]/20">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
            <p className="text-center text-gray-500 dark:text-gray-400 text-sm">
              Already have an account?{' '}
              <Link href="/login" className="text-[#FF6B57] hover:opacity-80 transition-opacity font-medium">Sign in</Link>
            </p>
            <p className="text-center text-gray-400 dark:text-gray-600 text-xs">Only Gmail, Outlook, Yahoo and major providers accepted.</p>
          </form>
        </div>
      </div>
    </div>
  );
}
