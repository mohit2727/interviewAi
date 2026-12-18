'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Mic, LayoutDashboard, ListChecks, BookOpen, User as UserIcon, LogOut, Menu, X, Plus } from 'lucide-react';
import { api, ApiError, clearToken, getToken, User } from '../../lib/api';
import { AuthProvider } from '../../lib/auth';
import { Skeleton } from '../../components/app/Motion';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/interviews', label: 'My interviews', icon: ListChecks },
  { href: '/learning', label: 'Learning plan', icon: BookOpen },
  { href: '/profile', label: 'Profile', icon: UserIcon },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
      return;
    }
    api<{ user: User }>('/api/v1/users/me')
      .then((r) => setUser(r.user))
      .catch((err: ApiError) => {
        if (err.status === 401) {
          clearToken();
          router.replace('/login');
        } else setError(err.message);
      });
  }, [router]);

  useEffect(() => setOpen(false), [pathname]);

  function signOut() {
    clearToken();
    router.replace('/login');
  }

  const active = (href: string) =>
    pathname === href || pathname.startsWith(href + '/') || (href === '/interviews' && pathname.startsWith('/results'));

  const nav = (
    <div className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-2 px-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white shadow-xs">
          <Mic className="h-4 w-4" />
        </div>
        <span className="text-lg font-semibold tracking-tight text-zincText-primary">Interview AI</span>
      </Link>
      <Link
        href="/interview/new"
        className="mt-6 flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-primary-hover active:scale-95"
      >
        <Plus className="h-4 w-4" />
        <span>New mock interview</span>
      </Link>
      <nav className="mt-6 space-y-1">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
              active(href) ? 'bg-primary-soft text-primary' : 'text-zincText-secondary hover:bg-surface-secondary hover:text-zincText-primary'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
      <div className="mt-auto border-t border-border-subtle pt-4">
        <p className="truncate px-2 text-sm font-medium text-zincText-primary">{user?.full_name || ' '}</p>
        <p className="truncate px-2 text-xs text-zincText-muted">{user?.email || ' '}</p>
        <button onClick={signOut} className="mt-3 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-zincText-secondary transition hover:bg-surface-secondary hover:text-zincText-primary">
          <LogOut className="h-4 w-4" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <AuthProvider value={{ user, signOut }}>
      <div className="min-h-screen bg-app md:flex">
        <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-border-subtle bg-surface p-4 md:block">{nav}</aside>

        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border-subtle bg-app/85 px-4 backdrop-blur-md md:hidden">
          <span className="text-base font-semibold text-zincText-primary">Interview AI</span>
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg p-2 text-zincText-primary hover:bg-surface-secondary">
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <AnimatePresence>
          {open && (
            <>
              <motion.div
                key="overlay"
                className="fixed inset-0 z-40 bg-black/30 md:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
              />
              <motion.aside
                key="drawer"
                className="fixed inset-y-0 left-0 z-50 w-64 bg-surface p-4 shadow-xl md:hidden"
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: 'tween', duration: 0.25 }}
              >
                <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-3 rounded-lg p-1.5 text-zincText-secondary hover:bg-surface-secondary">
                  <X className="h-4 w-4" />
                </button>
                {nav}
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <main className="flex-1 px-5 py-8 md:ml-60 md:px-10">
          <motion.div
            key={pathname}
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {user ? (
              children
            ) : error ? (
              <p className="text-sm text-status-error">{error}</p>
            ) : (
              <div className="mx-auto max-w-6xl space-y-4">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-28 w-full" />
                <Skeleton className="h-48 w-full" />
              </div>
            )}
          </motion.div>
        </main>
      </div>
    </AuthProvider>
  );
}
