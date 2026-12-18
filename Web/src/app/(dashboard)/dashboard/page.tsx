'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, Award, ListChecks, Mic } from 'lucide-react';
import { useAuth } from '../../../lib/auth';
import { useInterviews } from '../../../lib/useInterviews';
import { AnimatedNumber, ErrorBox, Skeleton, StaggerList, StaggerRow } from '../../../components/app/Motion';
import { InterviewRow } from '../../../components/app/InterviewRow';

const card = 'rounded-xl border border-border-subtle bg-surface p-5 shadow-xs';

export default function DashboardPage() {
  const { user } = useAuth();
  const { items, error, reload } = useInterviews();

  const completed = items?.filter((i) => i.state === 'COMPLETED').length ?? 0;
  const inProgress = (items?.length ?? 0) - completed;
  const stats = [
    { label: 'Sessions completed', value: completed, icon: <Award className="h-4 w-4 text-primary" /> },
    { label: 'In progress', value: inProgress, icon: <Clock className="h-4 w-4 text-zincText-muted" /> },
    { label: 'Total interviews', value: items?.length ?? 0, icon: <ListChecks className="h-4 w-4 text-status-warning" /> },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zincText-primary md:text-3xl">
            Welcome back{user ? `, ${user.full_name}` : ''}
          </h1>
          <p className="mt-1 text-sm text-zincText-secondary">Practice a new interview or continue one you started.</p>
        </div>
        <Link href="/interview/new" className="flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-primary-hover active:scale-95">
          <Mic className="h-4 w-4" />
          <span>Launch Mock Session</span>
        </Link>
      </div>

      {error && <ErrorBox message={error} onRetry={reload} />}

      <StaggerList className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <StaggerRow key={s.label} className={card}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zincText-secondary">{s.label}</span>
              {s.icon}
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-zincText-primary">
              {items ? <AnimatedNumber value={s.value} /> : '–'}
            </p>
          </StaggerRow>
        ))}
      </StaggerList>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zincText-primary">Recent interviews</h2>
          <Link href="/interviews" className="text-sm font-medium text-primary hover:underline">See all</Link>
        </div>
        {!items && !error && (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        )}
        {items && items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border-default bg-surface p-10 text-center">
            <p className="text-sm text-zincText-secondary">You have not started an interview yet.</p>
            <Link href="/interview/new" className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover">
              Start your first interview
            </Link>
          </div>
        )}
        {items && items.length > 0 && (
          <StaggerList className="space-y-3">
            {items.slice(0, 5).map((i) => (
              <InterviewRow key={i.interview_id} i={i} />
            ))}
          </StaggerList>
        )}
      </section>
    </div>
  );
}
