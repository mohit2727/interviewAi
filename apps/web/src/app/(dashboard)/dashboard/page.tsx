import Link from 'next/link';
import { Target, ArrowUpRight, Clock, Award, AlertCircle, BookOpen, Mic } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Top Welcome Banner */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zincText-primary md:text-3xl">
            Welcome back, Alex
          </h1>
          <p className="mt-1 text-sm text-zincText-secondary">
            Target Role: <span className="font-medium text-zincText-primary">Senior Full-Stack Engineer</span> (MNC Tier-1 Track)
          </p>
        </div>

        <Link
          href="/interview/new"
          className="flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-primary-hover"
        >
          <Mic className="h-4 w-4" />
          <span>Launch Mock Session</span>
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zincText-secondary">Overall Readiness</span>
            <span className="flex items-center text-xs font-medium text-status-success">
              +4% <ArrowUpRight className="h-3 w-3" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-zincText-primary">78%</p>
          <p className="mt-1 text-xs text-zincText-muted">Benchmarked for Tier-1 Product</p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zincText-secondary">Sessions Completed</span>
            <Clock className="h-4 w-4 text-zincText-muted" />
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-zincText-primary">6</p>
          <p className="mt-1 text-xs text-zincText-muted">3.5 hours total practice</p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zincText-secondary">Average Tech Score</span>
            <Award className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-zincText-primary">82/100</p>
          <p className="mt-1 text-xs text-zincText-muted">Top 15% among peers</p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zincText-secondary">Open Skill Gaps</span>
            <AlertCircle className="h-4 w-4 text-status-warning" />
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-zincText-primary">2</p>
          <p className="mt-1 text-xs text-zincText-muted">Ready for remediation</p>
        </div>
      </div>

      {/* Priority Skill Gap Remediation Callout */}
      <div className="rounded-2xl border border-primary-border bg-primary-soft/50 p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-md bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">
              <AlertCircle className="h-3.5 w-3.5" />
              <span>Identified in Last Mock Interview</span>
            </div>
            <h2 className="text-lg font-semibold text-zincText-primary">
              PostgreSQL Concurrency & MVCC Locking
            </h2>
            <p className="text-sm text-zincText-secondary">
              You hesitated when discussing B-Tree vs GIN indexing trade-offs and row-level locks under high write concurrency.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-primary-hover"
          >
            <BookOpen className="h-4 w-4" />
            <span>Fix Gap in 15 mins</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
