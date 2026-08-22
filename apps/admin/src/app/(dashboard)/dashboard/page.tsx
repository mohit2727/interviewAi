import { Users, Mic, BookOpen, Activity, ArrowUpRight } from 'lucide-react';

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zincText-primary">System Telemetry & Platform Overview</h1>
        <p className="mt-1 text-sm text-zincText-secondary">Real-time candidate activity, AI session volume, and evaluation latency metrics.</p>
      </div>

      {/* Metrics Row */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zincText-secondary">Total Candidates</span>
            <Users className="h-4 w-4 text-zincText-muted" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-zincText-primary">1,420</p>
          <p className="mt-1 text-xs text-status-success">+12% this week</p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zincText-secondary">Active Live Sessions</span>
            <Mic className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-zincText-primary">28</p>
          <p className="mt-1 text-xs text-zincText-muted">Duplex WebSockets active</p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zincText-secondary">Avg Round-Trip Latency</span>
            <Activity className="h-4 w-4 text-status-success" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-zincText-primary">740ms</p>
          <p className="mt-1 text-xs text-zincText-muted">Target &lt; 1000ms</p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zincText-secondary">Learning Remediations</span>
            <BookOpen className="h-4 w-4 text-status-warning" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-zincText-primary">894</p>
          <p className="mt-1 text-xs text-zincText-muted">Quizzes completed</p>
        </div>
      </div>
    </div>
  );
}
