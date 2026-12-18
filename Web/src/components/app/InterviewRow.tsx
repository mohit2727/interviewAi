'use client';

import React from 'react';
import Link from 'next/link';
import { Interview } from '../../lib/api';
import { ProgressBar, StaggerRow } from './Motion';

export function InterviewRow({ i }: { i: Interview }) {
  const done = i.state === 'COMPLETED';
  const pct = i.total_questions ? (i.answered / i.total_questions) * 100 : 0;
  return (
    <StaggerRow className="flex items-center justify-between gap-4 rounded-xl border border-border-subtle bg-surface p-4 shadow-xs">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium text-zincText-primary">{i.title}</p>
          <span className={`rounded px-1.5 py-0.5 text-2xs font-medium ${done ? 'bg-success-soft text-success' : 'bg-primary-soft text-primary'}`}>
            {done ? 'Completed' : 'In progress'}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-zincText-muted">
          {new Date(i.created_at).toLocaleString()} · {i.answered}/{i.total_questions} answered
        </p>
        <div className="mt-2 max-w-xs">
          <ProgressBar value={pct} />
        </div>
      </div>
      <Link href={done ? `/results/${i.interview_id}` : `/interview/${i.interview_id}`} className="shrink-0 text-sm font-medium text-primary hover:underline">
        {done ? 'View results' : 'Continue'}
      </Link>
    </StaggerRow>
  );
}
