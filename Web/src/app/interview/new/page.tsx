'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mic } from 'lucide-react';
import { api, ApiError, getToken, Interview } from '../../../lib/api';

const TYPES = [['technical', 'Technical'], ['hr', 'HR'], ['behavioral', 'Behavioral'], ['mixed', 'Mixed']];
const LEVELS = [['student_fresher', 'Student / fresher'], ['junior_1_3', 'Junior (1-3 years)'], ['mid_3_5', 'Mid (3-5 years)'], ['senior_5_plus', 'Senior (5+ years)']];
const DIFFS = [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard'], ['mnc_staff', 'Top company (staff level)']];

export default function NewInterviewPage() {
  const router = useRouter();
  const [role, setRole] = useState('');
  const [type, setType] = useState('technical');
  const [level, setLevel] = useState('junior_1_3');
  const [difficulty, setDifficulty] = useState('medium');
  const [minutes, setMinutes] = useState(30);
  const [topics, setTopics] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!getToken()) router.replace('/login');
  }, [router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors([]);
    try {
      const data = await api<Interview>('/api/v1/interviews', {
        method: 'POST',
        body: {
          title: `${role} practice interview`,
          target_role: role,
          interview_type: type,
          experience_level: level,
          difficulty,
          duration_minutes: minutes,
          focus_topics: topics.split(',').map((t) => t.trim()).filter(Boolean),
        },
      });
      router.push(`/interview/${data.interview_id}`);
    } catch (err) {
      const e2 = err as ApiError;
      if (e2.status === 401) {
        router.replace('/login');
        return;
      }
      setErrors(e2.details && e2.details.length ? e2.details : [e2.message]);
      setBusy(false);
    }
  }

  const field =
    'mt-1 w-full rounded-lg border border-border-default bg-surface px-3 py-2 text-sm text-zincText-primary outline-none focus:border-primary';
  const label = 'block text-xs font-medium text-zincText-secondary';

  return (
    <div className="flex min-h-screen items-center justify-center bg-app px-6 py-10">
      <div className="animate-fade-up w-full max-w-lg rounded-2xl border border-border-subtle bg-surface p-8 shadow-xs">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
            <Mic className="h-4 w-4" />
          </div>
          <span className="text-lg font-semibold text-zincText-primary">Interview AI</span>
        </Link>
        <h1 className="mt-6 text-xl font-semibold text-zincText-primary">Start a practice interview</h1>
        <form onSubmit={submit} className="mt-4 space-y-3">
          <label className={label}>
            Role you are aiming for
            <input className={field} value={role} onChange={(e) => setRole(e.target.value)} placeholder="Backend Engineer" required />
          </label>
          <label className={label}>
            Interview type
            <select className={field} value={type} onChange={(e) => setType(e.target.value)}>
              {TYPES.map(([v, l]) => (<option key={v} value={v}>{l}</option>))}
            </select>
          </label>
          <label className={label}>
            Experience level
            <select className={field} value={level} onChange={(e) => setLevel(e.target.value)}>
              {LEVELS.map(([v, l]) => (<option key={v} value={v}>{l}</option>))}
            </select>
          </label>
          <label className={label}>
            Difficulty
            <select className={field} value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              {DIFFS.map(([v, l]) => (<option key={v} value={v}>{l}</option>))}
            </select>
          </label>
          <label className={label}>
            Length
            <select className={field} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
            </select>
          </label>
          <label className={label}>
            Topics to focus on (optional, separated by commas)
            <input className={field} value={topics} onChange={(e) => setTopics(e.target.value)} placeholder="Node.js, databases" />
          </label>
          {errors.length > 0 && (
            <ul className="space-y-1 text-xs text-status-error">
              {errors.map((m, i) => (<li key={i}>{m}</li>))}
            </ul>
          )}
          <button type="submit" disabled={busy} className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-hover disabled:opacity-60">
            {busy ? 'Starting…' : 'Start interview'}
          </button>
        </form>
      </div>
    </div>
  );
}
