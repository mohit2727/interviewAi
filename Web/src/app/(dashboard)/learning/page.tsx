'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, ApiError } from '../../../lib/api';
import { useInterviews } from '../../../lib/useInterviews';
import { ErrorBox, ProgressBar, Skeleton, StaggerList, StaggerRow } from '../../../components/app/Motion';

interface Roadmap {
  message?: string;
  priority_gaps: unknown[];
}

const gapLabel = (g: unknown): string => {
  if (typeof g === 'string') return g;
  const o = (g || {}) as Record<string, unknown>;
  return String(o.name ?? o.skill ?? o.skill_name ?? 'Skill');
};

export default function LearningPage() {
  const { items } = useInterviews();
  const [map, setMap] = useState<Roadmap | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api<Roadmap>('/api/v1/learning/roadmap')
      .then(setMap)
      .catch((err: ApiError) => setError(err.message));
  }, []);

  const byType: Record<string, number> = {};
  (items || []).forEach((i) => {
    byType[i.interview_type] = (byType[i.interview_type] || 0) + 1;
  });
  const max = Math.max(1, ...Object.values(byType));

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zincText-primary">Learning plan</h1>
        <p className="mt-1 text-sm text-zincText-secondary">Skills to work on, and what you have practised so far.</p>
      </div>

      <section className="rounded-2xl border border-border-subtle bg-surface p-6 shadow-xs">
        <h2 className="text-lg font-semibold text-zincText-primary">Skills to improve</h2>
        {error && <div className="mt-3"><ErrorBox message={error} /></div>}
        {!map && !error && <Skeleton className="mt-3 h-16 w-full" />}
        {map && map.priority_gaps.length === 0 && (
          <p className="mt-2 text-sm text-zincText-secondary">
            No weak spots are listed yet. They will appear here once interviews are scored by the AI interviewer.
          </p>
        )}
        {map && map.priority_gaps.length > 0 && (
          <StaggerList className="mt-3 space-y-2">
            {map.priority_gaps.map((g, n) => (
              <StaggerRow key={n} className="rounded-lg bg-surface-secondary px-4 py-2 text-sm text-zincText-primary">{gapLabel(g)}</StaggerRow>
            ))}
          </StaggerList>
        )}
      </section>

      <section className="rounded-2xl border border-border-subtle bg-surface p-6 shadow-xs">
        <h2 className="text-lg font-semibold text-zincText-primary">Your practice so far</h2>
        {!items && <Skeleton className="mt-3 h-16 w-full" />}
        {items && items.length === 0 && (
          <p className="mt-2 text-sm text-zincText-secondary">
            Nothing yet. <Link href="/interview/new" className="font-medium text-primary hover:underline">Start an interview</Link> to build your plan.
          </p>
        )}
        {items && items.length > 0 && (
          <div className="mt-4 space-y-4">
            {Object.entries(byType).map(([t, n]) => (
              <div key={t}>
                <div className="mb-1 flex justify-between text-xs font-medium text-zincText-secondary">
                  <span className="capitalize">{t.replace(/_/g, ' ')}</span>
                  <span>{n} interview{n > 1 ? 's' : ''}</span>
                </div>
                <ProgressBar value={(n / max) * 100} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
