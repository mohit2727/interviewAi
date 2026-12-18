'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, ApiError, clearToken, Interview } from '../../../../lib/api';
import { AnimatedNumber, ErrorBox, ProgressBar, Skeleton, StaggerList, StaggerRow } from '../../../../components/app/Motion';

export default function ResultsPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [iv, setIv] = useState<Interview | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api<Interview>(`/api/v1/interviews/${params.id}`)
      .then(setIv)
      .catch((err: ApiError) => {
        if (err.status === 401) {
          clearToken();
          router.replace('/login');
        } else setError(err.status === 404 ? 'This interview was not found.' : err.message);
      });
  }, [params.id, router]);

  if (error) return <div className="mx-auto max-w-4xl"><ErrorBox message={error} /></div>;
  if (!iv)
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );

  const done = iv.state === 'COMPLETED';
  const pct = iv.total_questions ? (iv.answered / iv.total_questions) * 100 : 0;
  const facts = [
    ['Questions answered', `${iv.answered}/${iv.total_questions}`],
    ['Type', iv.interview_type],
    ['Difficulty', iv.difficulty],
    ['Length', `${iv.duration_minutes} min`],
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link href="/interviews" className="text-xs font-medium text-primary hover:underline">← My interviews</Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zincText-primary">{iv.title}</h1>
        <p className="mt-1 text-sm text-zincText-secondary">
          {iv.target_role} · {new Date(iv.created_at).toLocaleString()}
        </p>
      </div>

      <div className="rounded-2xl border border-border-subtle bg-surface p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zincText-primary">{done ? 'Interview complete' : 'Interview not finished yet'}</h2>
          <span className="text-2xl font-semibold text-primary"><AnimatedNumber value={Math.round(pct)} />%</span>
        </div>
        <div className="mt-3"><ProgressBar value={pct} /></div>
        {!done && (
          <Link href={`/interview/${iv.interview_id}`} className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover">
            Continue interview
          </Link>
        )}
      </div>

      <StaggerList className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {facts.map(([l, v]) => (
          <StaggerRow key={l} className="rounded-xl border border-border-subtle bg-surface p-4">
            <p className="text-xs text-zincText-muted">{l}</p>
            <p className="mt-1 text-sm font-semibold capitalize text-zincText-primary">{String(v).replace(/_/g, ' ')}</p>
          </StaggerRow>
        ))}
      </StaggerList>

      <p className="rounded-xl bg-primary-soft p-4 text-sm text-primary">
        Scores and written feedback will appear here once the AI interviewer is added. For now, here is a record of your answers.
      </p>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-zincText-primary">Your answers</h2>
        <StaggerList className="space-y-3">
          {iv.turns.map((t, n) => (
            <StaggerRow key={n} lift={false} className="rounded-xl border border-border-subtle bg-surface p-5">
              <p className="text-2xs font-semibold uppercase text-primary">Question {n + 1} · {t.topic}</p>
              <p className="mt-1 text-sm font-medium text-zincText-primary">{t.question}</p>
              <p className="mt-3 whitespace-pre-wrap text-sm text-zincText-secondary">
                {t.answer || <span className="text-zincText-muted">Not answered yet</span>}
              </p>
            </StaggerRow>
          ))}
        </StaggerList>
      </section>
    </div>
  );
}
