'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ThemeToggle from '../components/ThemeToggle';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMsg('');
    setLoading(true);
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || 'Something went wrong');
    else setMsg(data.message);
    setLoading(false);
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
            <h1 className="text-2xl font-black text-gray-900 dark:text-white">Forgot password?</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Enter your email and we&apos;ll send a reset link.</p>
          </div>

          <div className="bg-white dark:bg-[#0a0a12] border border-gray-200 dark:border-white/8 rounded-2xl p-8 shadow-sm dark:shadow-none">
            {msg ? (
              <div className="text-center">
                <p className="text-4xl mb-3">📬</p>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">{msg}</p>
                <Link href="/login" className="text-sm text-[#FF6B57] hover:opacity-80 transition-opacity">← Back to login</Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/50 text-red-600 dark:text-red-300 text-sm px-4 py-3 rounded-xl">
                    {error}
                  </div>
                )}
                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5 block">Email</label>
                  <input required type="email" value={email} onChange={e => setEmail(e.target.value)}
                    className="w-full bg-white dark:bg-white/[0.04] border border-gray-300 dark:border-white/10 text-gray-900 dark:text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B57]/40 focus:border-[#FF6B57]/60 placeholder-gray-400 dark:placeholder-gray-600 transition-all"
                    placeholder="you@gmail.com" />
                </div>
                <button type="submit" disabled={loading}
                  className="w-full bg-gradient-to-r from-[#FF6B57] to-[#ff8f57] hover:opacity-90 text-white py-3 rounded-xl font-bold transition-all disabled:opacity-50 shadow-lg shadow-[#FF6B57]/20">
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
                <p className="text-center text-sm">
                  <Link href="/login" className="text-[#FF6B57] hover:opacity-80 transition-opacity">← Back to login</Link>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
