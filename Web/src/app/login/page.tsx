'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mic } from 'lucide-react';
import { api, ApiError, setToken, User } from '../../lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors([]);
    try {
      const body = mode === 'login' ? { email, password } : { email, password, full_name: fullName };
      const data = await api<{ access_token: string; user: User }>(
        mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register',
        { method: 'POST', body }
      );
      setToken(data.access_token);
      router.push('/dashboard');
    } catch (err) {
      const e2 = err as ApiError;
      setErrors(e2.details && e2.details.length ? e2.details : [e2.message]);
    } finally {
      setBusy(false);
    }
  }

  const input =
    'mt-1 w-full rounded-lg border border-border-default bg-surface px-3 py-2 text-sm text-zincText-primary outline-none focus:border-primary';

  return (
    <div className="flex min-h-screen items-center justify-center bg-app px-6">
      <div className="animate-fade-up w-full max-w-sm rounded-2xl border border-border-subtle bg-surface p-8 shadow-xs">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
            <Mic className="h-4 w-4" />
          </div>
          <span className="text-lg font-semibold text-zincText-primary">Interview AI</span>
        </Link>
        <h1 className="mt-6 text-xl font-semibold text-zincText-primary">
          {mode === 'login' ? 'Sign in' : 'Create your account'}
        </h1>
        <form onSubmit={submit} className="mt-4 space-y-3">
          {mode === 'register' && (
            <label className="block text-xs font-medium text-zincText-secondary">
              Full name
              <input className={input} value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </label>
          )}
          <label className="block text-xs font-medium text-zincText-secondary">
            Email
            <input className={input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="block text-xs font-medium text-zincText-secondary">
            Password
            <input className={input} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {errors.length > 0 && (
            <ul className="space-y-1 text-xs text-status-error">
              {errors.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-hover disabled:opacity-60"
          >
            {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
        <button
          type="button"
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setErrors([]);
          }}
          className="mt-4 text-xs text-primary"
        >
          {mode === 'login' ? 'New here? Create an account' : 'Already have an account? Sign in'}
        </button>
      </div>
    </div>
  );
}
