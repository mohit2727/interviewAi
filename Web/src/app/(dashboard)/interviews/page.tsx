'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { useInterviews } from '../../../lib/useInterviews';
import { ErrorBox, Skeleton, StaggerList } from '../../../components/app/Motion';
import { InterviewRow } from '../../../components/app/InterviewRow';

const FILTERS = [
  ['all', 'All'],
  ['progress', 'In progress'],
  ['done', 'Completed'],
] as const;

export default function InterviewsPage() {
  const { items, error, reload } = useInterviews();
  const [filter, setFilter] = useState<'all' | 'progress' | 'done'>('all');

  const shown = (items || []).filter((i) =>
    filter === 'all' ? true : filter === 'done' ? i.state === 'COMPLETED' : i.state !== 'COMPLETED'
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zincText-primary">My interviews</h1>
          <p className="mt-1 text-sm text-zincText-secondary">Every practice interview you have started.</p>
        </div>
        <Link href="/interview/new" className="flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-primary-hover active:scale-95">
          <Plus className="h-4 w-4" />
          <span>New</span>
        </Link>
      </div>

      <div className="flex gap-2">
        {FILTERS.map(([v, l]) => (
          <button
            key={v}
            onClick={() => setFilter(v)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
              filter === v ? 'border-primary-border bg-primary-soft text-primary' : 'border-border-subtle bg-surface text-zincText-secondary hover:bg-surface-secondary'
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      {error && <ErrorBox message={error} onRetry={reload} />}
      {!items && !error && (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      )}
      {items && shown.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border-default bg-surface p-10 text-center text-sm text-zincText-secondary">
          {items.length === 0 ? 'No interviews yet. Start one to see it here.' : 'No interviews match this filter.'}
        </div>
      )}
      {shown.length > 0 && (
        <StaggerList key={filter} className="space-y-3">
          {shown.map((i) => (
            <InterviewRow key={i.interview_id} i={i} />
          ))}
        </StaggerList>
      )}
    </div>
  );
}
