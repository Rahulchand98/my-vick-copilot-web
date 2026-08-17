'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import ThemeToggle from './ThemeToggle';

export default function Nav() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me').then(r => { if (r.ok) setLoggedIn(true); });
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 bg-white/90 dark:bg-[#050507]/80 backdrop-blur-xl border-b border-gray-200 dark:border-white/8">
      <Link href="/" className="flex items-center gap-2.5">
        <Image src="/mascot.png" alt="VickCopilot" width={32} height={32} className="object-contain" />
        <span className="font-black text-gray-900 dark:text-white text-lg tracking-tight">Vick<span className="text-[#FF6B57]">Copilot</span></span>
      </Link>
      <div className="hidden md:flex items-center gap-8 text-sm text-gray-600 dark:text-gray-400">
        <Link href="/pricing" className="hover:text-gray-900 dark:hover:text-white transition-colors">Pricing</Link>
        <a href="#features" className="hover:text-gray-900 dark:hover:text-white transition-colors">Features</a>
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        {loggedIn ? (
          <>
            <Link href="/launch" className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors px-4 py-2">Launch</Link>
            <Link href="/dashboard" className="text-sm bg-gradient-to-r from-[#FF6B57] to-[#ff8f57] text-white font-bold px-4 py-2 rounded-lg hover:opacity-90 transition-all shadow-lg shadow-[#FF6B57]/20">Dashboard</Link>
          </>
        ) : (
          <>
            <Link href="/login" className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors px-4 py-2">Sign in</Link>
            <Link href="/signup" className="text-sm bg-gradient-to-r from-[#FF6B57] to-[#ff8f57] text-white font-bold px-4 py-2 rounded-lg hover:opacity-90 transition-all shadow-lg shadow-[#FF6B57]/20">Get started free</Link>
          </>
        )}
      </div>
    </nav>
  );
}
