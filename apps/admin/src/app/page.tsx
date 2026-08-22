import Link from 'next/link';
import { ShieldCheck, ArrowRight } from 'lucide-react';

export default function AdminIndexPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-app p-6">
      <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface p-8 shadow-sm text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-semibold text-zincText-primary">Admin Governance Portal</h1>
        <p className="mt-2 text-sm text-zincText-secondary">
          Manage candidate sessions, question banks, learning content, and AI system prompts.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-primary-hover"
        >
          <span>Enter Admin Dashboard</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
