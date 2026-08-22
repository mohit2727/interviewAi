import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  HelpCircle,
  BookOpen,
  Sparkles,
  Settings,
  ShieldCheck,
} from 'lucide-react';

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-app">
      {/* Left Sidebar Navigation */}
      <aside className="w-64 border-r border-border-subtle bg-surface px-4 py-6">
        <div className="flex items-center gap-2.5 px-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <span className="block text-sm font-semibold tracking-tight text-zincText-primary">
              Interview AI
            </span>
            <span className="block text-2xs text-zincText-muted">Admin Control Center</span>
          </div>
        </div>

        <nav className="mt-8 space-y-1">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-lg bg-primary-soft px-3 py-2 text-sm font-medium text-primary"
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Overview</span>
          </Link>

          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-zincText-secondary hover:bg-surface-secondary hover:text-zincText-primary"
          >
            <Users className="h-4 w-4" />
            <span>Candidates</span>
          </Link>

          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-zincText-secondary hover:bg-surface-secondary hover:text-zincText-primary"
          >
            <MessageSquare className="h-4 w-4" />
            <span>Interview Sessions</span>
          </Link>

          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-zincText-secondary hover:bg-surface-secondary hover:text-zincText-primary"
          >
            <HelpCircle className="h-4 w-4" />
            <span>Question Banks</span>
          </Link>

          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-zincText-secondary hover:bg-surface-secondary hover:text-zincText-primary"
          >
            <BookOpen className="h-4 w-4" />
            <span>Learning Content</span>
          </Link>

          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-zincText-secondary hover:bg-surface-secondary hover:text-zincText-primary"
          >
            <Sparkles className="h-4 w-4" />
            <span>Prompt Templates</span>
          </Link>

          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-zincText-secondary hover:bg-surface-secondary hover:text-zincText-primary"
          >
            <Settings className="h-4 w-4" />
            <span>System Settings</span>
          </Link>
        </nav>
      </aside>

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border-subtle bg-surface px-8">
          <div className="text-sm font-medium text-zincText-secondary">Admin Environment: Production</div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 rounded-full bg-status-success-soft px-2.5 py-0.5 text-xs font-medium text-status-success">
              ● All 4 Services Healthy
            </span>
          </div>
        </header>

        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}
