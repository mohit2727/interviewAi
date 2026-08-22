'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Mic, MicOff, Volume2, X, Clock, Radio, Sparkles } from 'lucide-react';

export default function LiveInterviewStudioPage({
  params,
}: {
  params: { id: string };
}) {
  const [isMuted, setIsMuted] = useState(false);
  const [aiState, setAiState] = useState<'LISTENING' | 'THINKING' | 'SPEAKING'>('SPEAKING');
  const [secondsRemaining, setSecondsRemaining] = useState(1800); // 30 mins

  // Simulate countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex h-screen flex-col bg-app">
      {/* Studio Header Bar */}
      <header className="flex h-16 items-center justify-between border-b border-border-subtle bg-surface px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white">
            <Mic className="h-4 w-4" />
          </div>
          <div>
            <span className="text-sm font-semibold text-zincText-primary">
              Full-Stack System Architecture Interview
            </span>
            <span className="ml-2 rounded bg-primary-soft px-1.5 py-0.5 text-2xs font-medium text-primary">
              MNC Staff Tier
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 rounded-full border border-border-subtle bg-surface-secondary px-3 py-1 text-xs font-mono font-medium text-zincText-primary">
            <Clock className="h-3.5 w-3.5 text-zincText-muted" />
            <span>{formatTime(secondsRemaining)}</span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-status-success">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            <span>Duplex Connected</span>
          </div>

          <Link
            href="/dashboard"
            className="flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-zincText-secondary transition hover:bg-surface-secondary hover:text-zincText-primary"
          >
            <X className="h-3.5 w-3.5" />
            <span>End Session</span>
          </Link>
        </div>
      </header>

      {/* Main Studio Area */}
      <main className="flex flex-1 flex-col overflow-hidden px-6 py-6 md:px-16">
        {/* Top: AI Presence Visualizer */}
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-primary-soft">
            <div
              className={`h-16 w-16 rounded-full bg-primary transition-transform duration-500 ${
                aiState === 'SPEAKING'
                  ? 'scale-110 shadow-md shadow-primary/30'
                  : aiState === 'THINKING'
                  ? 'scale-95 animate-spin'
                  : 'scale-100 opacity-90'
              }`}
            />
          </div>

          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-primary-border bg-primary-soft px-3 py-0.5 text-xs font-medium text-primary">
            <Sparkles className="h-3 w-3" />
            <span>AI State: {aiState}</span>
          </div>
        </div>

        {/* Middle: Editorial Live Transcript Stream */}
        <div className="flex-1 overflow-y-auto rounded-2xl border border-border-subtle bg-surface p-6 shadow-xs">
          <div className="mx-auto max-w-3xl space-y-6">
            {/* AI Turn */}
            <div className="space-y-1.5">
              <span className="inline-block rounded-md bg-primary-soft px-2 py-0.5 text-2xs font-semibold text-primary">
                AI INTERVIEWER
              </span>
              <p className="text-base leading-relaxed text-zincText-primary">
                "Welcome, Alex. To start off our technical round today, could you explain how
                the Node.js event loop handles microtasks versus macrotasks during asynchronous I/O execution?"
              </p>
            </div>

            {/* Candidate Turn */}
            <div className="space-y-1.5">
              <span className="inline-block rounded-md bg-surface-secondary px-2 py-0.5 text-2xs font-semibold text-zincText-secondary">
                YOU
              </span>
              <p className="text-base leading-relaxed text-zincText-secondary">
                "Sure. In Node.js, microtasks such as process.nextTick and Promise callbacks take priority.
                Whenever an ongoing synchronous operation completes, Node.js exhausts the microtask queue
                completely before advancing to the next phase of the libuv event loop..."
              </p>
            </div>

            {/* AI Response */}
            <div className="space-y-1.5">
              <span className="inline-block rounded-md bg-primary-soft px-2 py-0.5 text-2xs font-semibold text-primary">
                AI INTERVIEWER
              </span>
              <p className="text-base leading-relaxed text-zincText-primary">
                "Good. What potential danger arises if a microtask recursively enqueues another microtask, and how would you prevent event loop starvation?"
              </p>
            </div>
          </div>
        </div>

        {/* Bottom: Studio Control Bar */}
        <div className="mt-4 flex items-center justify-between rounded-xl border border-border-subtle bg-surface px-6 py-3 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                isMuted
                  ? 'bg-status-error-soft text-status-error'
                  : 'bg-primary-soft text-primary hover:bg-primary-hover hover:text-white'
              }`}
            >
              {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              <span>{isMuted ? 'Microphone Muted' : 'Microphone Active'}</span>
            </button>

            <div className="hidden items-center gap-1.5 md:flex">
              <span className="text-xs text-zincText-muted">Input Level:</span>
              <div className="flex h-3 w-20 items-center gap-0.5">
                <div className="h-full w-1 rounded-full bg-status-success" />
                <div className="h-full w-1 rounded-full bg-status-success" />
                <div className="h-full w-1 rounded-full bg-status-success" />
                <div className="h-3/4 w-1 rounded-full bg-status-success" />
                <div className="h-1/2 w-1 rounded-full bg-border-default" />
                <div className="h-1/2 w-1 rounded-full bg-border-default" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-zincText-secondary">Interrupt AI anytime by speaking</span>
          </div>
        </div>
      </main>
    </div>
  );
}
