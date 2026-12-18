'use client';

import React from 'react';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../../lib/auth';
import { useInterviews } from '../../../lib/useInterviews';
import { AnimatedNumber, StaggerList, StaggerRow } from '../../../components/app/Motion';

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const { items } = useInterviews();
  const initials = (user?.full_name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
  const done = items?.filter((i) => i.state === 'COMPLETED').length ?? 0;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight text-zincText-primary">Profile</h1>
      <StaggerList className="space-y-4">
        <StaggerRow lift={false} className="flex items-center gap-4 rounded-2xl border border-border-subtle bg-surface p-6 shadow-xs">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-lg font-semibold text-white">{initials}</div>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold text-zincText-primary">{user?.full_name}</p>
            <p className="truncate text-sm text-zincText-secondary">{user?.email}</p>
          </div>
        </StaggerRow>
        <div className="grid grid-cols-2 gap-4">
          <StaggerRow className="rounded-xl border border-border-subtle bg-surface p-5">
            <p className="text-xs text-zincText-muted">Interviews started</p>
            <p className="mt-2 text-3xl font-semibold text-zincText-primary">{items ? <AnimatedNumber value={items.length} /> : '–'}</p>
          </StaggerRow>
          <StaggerRow className="rounded-xl border border-border-subtle bg-surface p-5">
            <p className="text-xs text-zincText-muted">Completed</p>
            <p className="mt-2 text-3xl font-semibold text-zincText-primary">{items ? <AnimatedNumber value={done} /> : '–'}</p>
          </StaggerRow>
        </div>
        <StaggerRow lift={false}>
          <button onClick={signOut} className="flex items-center gap-2 rounded-lg border border-border-default bg-surface px-4 py-2 text-sm font-medium text-zincText-primary transition hover:bg-surface-secondary active:scale-95">
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </StaggerRow>
      </StaggerList>
    </div>
  );
}
