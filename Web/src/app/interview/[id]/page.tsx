'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { Mic, X, Clock, Sparkles, Send } from 'lucide-react';
import { api, ApiError, clearToken, getToken, Interview } from '../../../lib/api';
import { ProgressBar, Skeleton, ThinkingDots } from '../../../components/app/Motion';

export default function LiveInterviewStudioPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [interview, setInterview] = useState<Interview | null>(null);
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now());
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
      return;
    }
    api<Interview>(`/api/v1/interviews/${params.id}`)
      .then(setInterview)
      .catch((err: ApiError) => {
        if (err.status === 401) {
          clearToken();
          router.replace('/login');
        } else setError(err.status === 404 ? 'This interview was not found.' : err.message);
      });
  }, [params.id, router]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [interview?.turns.length, interview?.state, busy]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!answer.trim() || busy) return;
    setBusy(true);
    setError('');
    try {
      const data = await api<Interview>(`/api/v1/interviews/${params.id}/answer`, { method: 'POST', body: { answer } });
      setInterview(data);
      setAnswer('');
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setBusy(false);
    }
  }

  const done = interview?.state === 'COMPLETED';
  let secs = 0;
  if (interview) {
    const end = new Date(interview.created_at).getTime() + interview.duration_minutes * 60000;
    secs = Math.max(0, Math.floor((end - now) / 1000));
  }
  const time = `${Math.floor(secs / 60).toString().padStart(2, '0')}:${(secs % 60).toString().padStart(2, '0')}`;
  const aiState = done ? 'FINISHED' : busy ? 'THINKING' : 'LISTENING';
  const pct = interview && interview.total_questions ? (interview.answered / interview.total_questions) * 100 : 0;
  const fade = {
    initial: reduce ? (false as const) : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.35 },
  };

  return (
    <div className="flex h-screen flex-col bg-app">
      <header className="flex h-16 items-center justify-between border-b border-border-subtle bg-surface px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white">
            <Mic className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold text-zincText-primary">{interview?.title || 'Interview'}</span>
          {interview && (
            <span className="ml-2 rounded bg-primary-soft px-1.5 py-0.5 text-2xs font-medium text-primary">
              Question {Math.min(interview.answered + 1, interview.total_questions)} of {interview.total_questions}
            </span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 rounded-full border border-border-subtle bg-surface-secondary px-3 py-1 text-xs font-mono font-medium text-zincText-primary">
            <Clock className="h-3.5 w-3.5 text-zincText-muted" />
            <span>{time}</span>
          </div>
          <Link href="/dashboard" className="flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-zincText-secondary transition hover:bg-surface-secondary hover:text-zincText-primary">
            <X className="h-3.5 w-3.5" />
            <span>{done ? 'Back to dashboard' : 'End Session'}</span>
          </Link>
        </div>
      </header>
      <div className="h-1.5 bg-surface-secondary">{interview && <ProgressBar value={pct} />}</div>

      <main className="flex flex-1 flex-col overflow-hidden px-6 py-6 md:px-16">
        <div className="flex flex-col items-center justify-center py-4 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary-border bg-primary-soft px-3 py-0.5 text-xs font-medium text-primary">
            <Sparkles className="h-3 w-3" />
            <span>AI State: {aiState}</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto rounded-2xl border border-border-subtle bg-surface p-6 shadow-xs">
          <div className="mx-auto max-w-3xl space-y-6">
            {!interview && !error && (
              <div className="space-y-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-6 w-3/4" />
              </div>
            )}
            {interview?.turns.map((t, i) => (
              <motion.div key={i} {...fade} className="space-y-4">
                <div className="space-y-1.5">
                  <span className="inline-block rounded-md bg-primary-soft px-2 py-0.5 text-2xs font-semibold text-primary">AI INTERVIEWER</span>
                  <p className="text-base leading-relaxed text-zincText-primary">{t.question}</p>
                </div>
                {t.answer && (
                  <div className="space-y-1.5">
                    <span className="inline-block rounded-md bg-surface-secondary px-2 py-0.5 text-2xs font-semibold text-zincText-secondary">YOU</span>
                    <p className="whitespace-pre-wrap text-base leading-relaxed text-zincText-secondary">{t.answer}</p>
                  </div>
                )}
              </motion.div>
            ))}
            {busy && (
              <div className="flex items-center gap-2 text-xs text-zincText-muted">
                <ThinkingDots />
                <span>Preparing the next question…</span>
              </div>
            )}
            {done && (
              <motion.div {...fade} className="rounded-lg bg-primary-soft p-4 text-sm text-primary">
                <p>Interview finished. Well done — you answered all {interview?.total_questions} questions.</p>
                <Link href={`/results/${params.id}`} className="mt-3 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover">
                  View results
                </Link>
              </motion.div>
            )}
            <div ref={endRef} />
          </div>
        </div>

        {error && <p className="mt-3 text-sm text-status-error">{error}</p>}

        {interview && !done && (
          <form onSubmit={send} className="mt-4 flex items-end gap-3 rounded-xl border border-border-subtle bg-surface px-4 py-3 shadow-xs">
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              rows={3}
              maxLength={4000}
              placeholder="Type your answer here…"
              className="flex-1 resize-none rounded-lg border border-border-default bg-surface px-3 py-2 text-sm text-zincText-primary outline-none focus:border-primary"
            />
            <button type="submit" disabled={busy || !answer.trim()} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-hover active:scale-95 disabled:opacity-60">
              <Send className="h-4 w-4" />
              <span>{busy ? 'Sending…' : 'Send answer'}</span>
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
