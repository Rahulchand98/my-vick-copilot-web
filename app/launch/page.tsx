'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ThemeToggle from '../components/ThemeToggle';

export default function LaunchPage() {
  const [status, setStatus] = useState<'idle' | 'trying' | 'opened' | 'notInstalled'>('idle');

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.ok ? r.json() : null).then(u => {
      if (!u) { window.location.href = '/login'; }
    });
  }, []);

  const handleLaunch = () => {
    setStatus('trying');

    window.location.href = 'vickcopilot://launch';

    const timer = setTimeout(() => {
      setStatus('notInstalled');
    }, 2500);

    const onBlur = () => {
      clearTimeout(timer);
      setStatus('opened');
      window.removeEventListener('blur', onBlur);
    };
    window.addEventListener('blur', onBlur);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] text-gray-900 dark:text-white flex flex-col">
      <nav className="flex items-center justify-between px-8 py-4 border-b border-gray-200 dark:border-white/5 bg-white dark:bg-transparent">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <Image src="/mascot.png" alt="VickCopilot" width={52} height={52} className="object-contain" />
          <span className="font-bold text-gray-900 dark:text-white">VickCopilot</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/dashboard" className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors">← Dashboard</Link>
        </div>
      </nav>

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="text-center max-w-md w-full">
          <div className="text-6xl mb-6">🚀</div>
          <h1 className="text-3xl font-black mb-3 text-gray-900 dark:text-white">Launch VickCopilot</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-10">Click the button below to open the desktop app. Make sure it&apos;s installed on your computer.</p>

          {status === 'idle' && (
            <button onClick={handleLaunch}
              className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white py-4 rounded-2xl font-bold text-lg transition-all shadow-lg shadow-violet-500/20">
              Launch App
            </button>
          )}

          {status === 'trying' && (
            <div className="w-full bg-violet-100 dark:bg-violet-900/30 border border-violet-200 dark:border-violet-700/50 rounded-2xl py-4 px-6">
              <p className="text-violet-700 dark:text-violet-300 font-semibold">Opening app...</p>
              <p className="text-violet-500 dark:text-violet-400 text-sm mt-1">If nothing happens, the app may not be installed.</p>
            </div>
          )}

          {status === 'opened' && (
            <div className="w-full bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700/50 rounded-2xl py-5 px-6">
              <p className="text-2xl mb-2">✅</p>
              <p className="text-green-700 dark:text-green-300 font-bold">App opened successfully!</p>
              <p className="text-green-600 dark:text-green-400 text-sm mt-1">Switch to the VickCopilot window on your desktop.</p>
              <button onClick={handleLaunch} className="mt-4 text-sm text-green-600 dark:text-green-400 underline">
                Open again
              </button>
            </div>
          )}

          {status === 'notInstalled' && (
            <div className="space-y-4">
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 rounded-2xl py-5 px-6">
                <p className="text-2xl mb-2">⚠️</p>
                <p className="text-amber-700 dark:text-amber-300 font-bold">App not detected</p>
                <p className="text-amber-600 dark:text-amber-400 text-sm mt-1">VickCopilot doesn&apos;t appear to be installed on this computer.</p>
              </div>
              <a href="/api/download/windows"
                className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white py-4 rounded-2xl font-bold text-base transition-all">
                Download VickCopilot for Windows
              </a>
              <button onClick={() => setStatus('idle')} className="text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                ← Try again
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
