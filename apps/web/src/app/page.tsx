import Link from 'next/link';
import { Mic, Sparkles, Target, Award, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-app">
      {/* Top Header Navigation */}
      <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-border-subtle bg-app/85 px-6 backdrop-blur-md md:px-12">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white shadow-xs">
            <Mic className="h-4 w-4" />
          </div>
          <span className="text-lg font-semibold tracking-tight text-zincText-primary">
            Interview AI
          </span>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-zincText-secondary transition hover:text-zincText-primary"
          >
            Dashboard
          </Link>
          <Link
            href="/interview/new"
            className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-primary-hover active:bg-primary-active"
          >
            <span>Start Practice</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-6 py-20 text-center md:py-28">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary-border bg-primary-soft px-3.5 py-1 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Voice-First AI Interview Readiness Platform</span>
          </div>

          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-zincText-primary md:text-6xl md:leading-[1.15]">
            Master technical interviews through{' '}
            <span className="text-primary">realistic voice conversation</span>.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-zincText-secondary">
            Practice adaptive mock interviews with sub-second voice turn-taking, get instant
            multi-dimensional scorecards, and resolve skill gaps with targeted quizzes.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/interview/demo"
              className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-medium text-white shadow-sm transition hover:bg-primary-hover"
            >
              <Mic className="h-5 w-5" />
              <span>Launch Live Mock Interview</span>
            </Link>
            <Link
              href="/dashboard"
              className="rounded-xl border border-border-default bg-surface px-6 py-3.5 text-base font-medium text-zincText-primary shadow-xs transition hover:bg-surface-hover"
            >
              View Candidate Dashboard
            </Link>
          </div>
        </section>

        {/* Closed-Loop Product Flywheel */}
        <section className="border-t border-border-subtle bg-surface py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-zincText-primary md:text-3xl">
                The Closed-Loop Skill Mastery Engine
              </h2>
              <p className="mt-2 text-zincText-secondary">
                We don’t just score your answers — we teach you how to fix your weaknesses.
              </p>
            </div>

            <div className="mt-14 grid gap-8 md:grid-cols-3">
              <div className="rounded-2xl border border-border-subtle bg-app p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <Mic className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-zincText-primary">
                  1. Adaptive Voice Simulation
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zincText-secondary">
                  Experience natural voice turn-taking with live transcripts. The AI probes deeper
                  on strong answers and clarifies vague concepts.
                </p>
              </div>

              <div className="rounded-2xl border border-border-subtle bg-app p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-status-warning-soft text-status-warning">
                  <Target className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-zincText-primary">
                  2. Granular Skill Gap Detection
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zincText-secondary">
                  Objective evaluations measure technical accuracy, problem solving, and speech
                  delivery (filler words, pacing) with zero pseudo-science.
                </p>
              </div>

              <div className="rounded-2xl border border-border-subtle bg-app p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-status-success-soft text-status-success">
                  <Award className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-zincText-primary">
                  3. Remedial Learning & Re-Test
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zincText-secondary">
                  Direct links from detected weaknesses to interactive micro-lessons and scenario
                  quizzes, followed by targeted re-interviews.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border-subtle bg-app py-8 text-center text-xs text-zincText-muted">
        <p>© 2026 Interview AI. All rights reserved. Private & Confidential.</p>
      </footer>
    </div>
  );
}
