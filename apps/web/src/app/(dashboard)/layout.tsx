import Link from 'next/link';
import { Mic, LayoutDashboard, BookOpen, TrendingUp, User, Settings, Plus } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-app">
      {/* Top Header Navigation */}
      <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-border-subtle bg-app/85 px-6 backdrop-blur-md md:px-12">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white shadow-xs">
              <Mic className="h-4 w-4" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-zincText-primary">
              Interview AI
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-lg bg-surface px-3 py-1.5 text-sm font-medium text-primary shadow-xs"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Dashboard</span>
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-zincText-secondary hover:text-zincText-primary"
            >
              <BookOpen className="h-4 w-4" />
              <span>Learning Hub</span>
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-zincText-secondary hover:text-zincText-primary"
            >
              <TrendingUp className="h-4 w-4" />
              <span>Skill Mastery</span>
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/interview/new"
            className="flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-sm font-medium text-white shadow-xs transition hover:bg-primary-hover"
          >
            <Plus className="h-4 w-4" />
            <span>New Mock Interview</span>
          </Link>

          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-border-default bg-surface text-xs font-semibold text-zincText-primary">
            AJ
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 px-6 py-8 md:px-12">{children}</main>
    </div>
  );
}
