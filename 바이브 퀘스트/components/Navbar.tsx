'use client';

import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { useGame } from '@/context/GameContext';
import { LEVEL_NAMES } from '@/lib/levels';

export default function Navbar() {
  const { xp, level, hydrated } = useGame();
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Apply saved theme on mount
  useEffect(() => {
    const saved = localStorage.getItem('vibequest:theme') as 'dark' | 'light' | null;
    const initial = saved ?? 'dark';
    document.documentElement.classList.toggle('dark', initial === 'dark');
    setTheme(initial);
  }, []);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', next === 'dark');
    localStorage.setItem('vibequest:theme', next);
    setTheme(next);
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-zinc-200 bg-white/80 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-primary transition-opacity hover:opacity-80"
        >
          <span className="text-xl">⚡</span>
          <span className="text-lg tracking-tight">VibeQuest</span>
        </Link>

        {/* Right side */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Nav links — hidden on smallest screens */}
          <div className="hidden items-center sm:flex">
            <NavLink href="/">홈</NavLink>
            <NavLink href="/profile">프로필</NavLink>
            <NavLink href="/gallery">갤러리</NavLink>
          </div>

          {/* XP / Level badge */}
          <div className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-900">
            <span>⭐</span>
            {hydrated ? (
              <>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {xp.toLocaleString()} XP
                </span>
                <span className="text-zinc-400">·</span>
                <span className="text-zinc-500 dark:text-zinc-400">
                  Lv.{level} {LEVEL_NAMES[level]}
                </span>
              </>
            ) : (
              <span className="h-4 w-28 animate-pulse rounded bg-zinc-300 dark:bg-zinc-700" />
            )}
          </div>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            aria-label="테마 전환"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-sm transition-colors hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-500"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-md px-3 py-1.5 text-sm text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
    >
      {children}
    </Link>
  );
}
