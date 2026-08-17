'use client';
import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 dark:border-white/8 bg-gray-50 dark:bg-[#050508] pt-16 pb-8 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <Image src="/mascot.png" alt="VickCopilot" width={80} height={80} className="object-contain -mb-2" />
              <span className="font-black text-gray-900 dark:text-white text-lg tracking-tight">Vick<span className="text-[#FF6B57]">Copilot</span></span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed">Your invisible AI copilot for every interview.</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">Product</p>
            <ul className="space-y-2.5 text-sm text-gray-500">
              <li><Link href="/#features" className="hover:text-gray-900 dark:hover:text-white transition-colors">Features</Link></li>
              <li><Link href="/pricing" className="hover:text-gray-900 dark:hover:text-white transition-colors">Pricing</Link></li>
              <li><Link href="/#demo" className="hover:text-gray-900 dark:hover:text-white transition-colors">Demo</Link></li>
              <li><Link href="/dashboard" className="hover:text-gray-900 dark:hover:text-white transition-colors">Dashboard</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">Download</p>
            <ul className="space-y-2.5 text-sm text-gray-500">
              <li><a href="/api/download/windows" className="hover:text-gray-900 dark:hover:text-white transition-colors">Windows</a></li>
              <li><a href="/api/download/mac?arch=arm64" className="hover:text-gray-900 dark:hover:text-white transition-colors">Mac (Apple Silicon)</a></li>
              <li><a href="/api/download/mac?arch=x64" className="hover:text-gray-900 dark:hover:text-white transition-colors">Mac (Intel)</a></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">Account</p>
            <ul className="space-y-2.5 text-sm text-gray-500">
              <li><Link href="/login" className="hover:text-gray-900 dark:hover:text-white transition-colors">Sign In</Link></li>
              <li><Link href="/signup" className="hover:text-gray-900 dark:hover:text-white transition-colors">Sign Up</Link></li>
              <li><Link href="/forgot-password" className="hover:text-gray-900 dark:hover:text-white transition-colors">Reset Password</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-200 dark:border-white/8 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-400 text-xs">© {new Date().getFullYear()} VickCopilot. All rights reserved.</p>
          <p className="text-gray-400 text-xs">Built for candidates who refuse to wing it.</p>
        </div>
      </div>
    </footer>
  );
}
