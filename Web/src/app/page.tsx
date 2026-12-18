import Link from 'next/link';
import {
  Mic,
  Sparkles,
  Target,
  Award,
  ArrowRight,
  ShieldCheck,
  Zap,
  Brain,
  BarChart3,
  Clock,
  BookOpen,
  Briefcase,
  GraduationCap,
  RefreshCw,
} from 'lucide-react';
import {
  CountUp,
  FaqItem,
  HeroItem,
  Reveal,
  ScoreBar,
  Stagger,
  StaggerItem,
} from '../components/landing/Motion';

const features = [
  { icon: Mic, title: 'Voice-first conversation', text: 'Answer out loud like in a real interview, with a live transcript beside you.' },
  { icon: Brain, title: 'Adaptive questions', text: 'Follow-up questions react to what you said, so every session feels different.' },
  { icon: BarChart3, title: 'Clear scorecards', text: 'See how you did on accuracy, problem solving and delivery, not just one number.' },
  { icon: Clock, title: 'Your own pace', text: 'Choose the role, level, difficulty and length. Practise in 10 minutes or an hour.' },
  { icon: BookOpen, title: 'Learning plan', text: 'Weak spots turn into short lessons and quizzes so you know what to work on next.' },
  { icon: ShieldCheck, title: 'Private by default', text: 'Your practice sessions belong to you. Only you see your own interviews.' },
];

const steps = [
  { n: '1', title: 'Pick your interview', text: 'Choose a role, interview type, level and the topics to focus on.' },
  { n: '2', title: 'Answer the questions', text: 'Respond to the interviewer one question at a time, with a timer running.' },
  { n: '3', title: 'Review your results', text: 'Get feedback on each answer and see where you can improve.' },
  { n: '4', title: 'Practise again', text: 'Work on weak topics, then retake an interview and watch your progress.' },
];

const audiences = [
  { icon: GraduationCap, title: 'Students & graduates', text: 'Build confidence before your first interviews.' },
  { icon: Briefcase, title: 'Job switchers', text: 'Warm up for senior or new-domain roles without risking a real chance.' },
  { icon: RefreshCw, title: 'Returning candidates', text: 'Get back into interview shape after time away.' },
];

const faqs = [
  { question: 'Do I need to install anything?', answer: 'No. Interview AI runs in your browser. Just create an account and start practising.' },
  { question: 'What kinds of interviews can I practise?', answer: 'You choose the role, interview type, level and focus topics when you start a session.' },
  { question: 'Is voice available now?', answer: 'Voice conversation is the goal of the product and is being built. Right now you can practise by typing your answers.' },
  { question: 'Who can see my answers?', answer: 'Only you. Each person sees only their own interviews.' },
];

const stats = [
  { value: 5, suffix: '', label: 'Questions per practice round' },
  { value: 3, suffix: '', label: 'Skill areas scored' },
  { value: 100, suffix: '%', label: 'Private to you' },
  { value: 24, suffix: '/7', label: 'Practise any time' },
];

const navLink = 'text-sm font-medium text-zincText-secondary transition hover:text-zincText-primary';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-app">
      <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-border-subtle bg-app/85 px-6 backdrop-blur-md md:px-12">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white shadow-xs">
            <Mic className="h-4 w-4" />
          </div>
          <span className="text-lg font-semibold tracking-tight text-zincText-primary">Interview AI</span>
        </div>

        <nav className="hidden items-center gap-6 md:flex">
          <a href="#features" className={navLink}>Features</a>
          <a href="#how-it-works" className={navLink}>How it works</a>
          <a href="#faq" className={navLink}>FAQ</a>
        </nav>

        <div className="flex items-center gap-4">
          <Link href="/dashboard" className={navLink}>Dashboard</Link>
          <Link
            href="/interview/new"
            className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-primary-hover active:bg-primary-active"
          >
            <span>Start Practice</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="animate-float-slow absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary-soft blur-3xl" />
            <div
              className="animate-float-slow absolute -right-20 top-40 h-80 w-80 rounded-full bg-status-warning-soft blur-3xl"
              style={{ animationDelay: '3s' }}
            />
          </div>

          <div className="relative mx-auto max-w-5xl px-6 py-20 text-center md:py-28">
            <HeroItem>
              <div className="inline-flex items-center gap-2 rounded-full border border-primary-border bg-primary-soft px-3.5 py-1 text-xs font-medium text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Voice-First AI Interview Readiness Platform</span>
              </div>
            </HeroItem>

            <HeroItem delay={0.1}>
              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-zincText-primary md:text-6xl md:leading-[1.15]">
                Master technical interviews through{' '}
                <span className="text-primary">realistic voice conversation</span>.
              </h1>
            </HeroItem>

            <HeroItem delay={0.2}>
              <p className="mx-auto mt-6 max-w-2xl text-lg text-zincText-secondary">
                Practice adaptive mock interviews with sub-second voice turn-taking, get instant
                multi-dimensional scorecards, and resolve skill gaps with targeted quizzes.
              </p>
            </HeroItem>

            <HeroItem delay={0.3}>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/interview/new"
                  className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-primary-hover"
                >
                  <Mic className="h-5 w-5" />
                  <span>Launch Live Mock Interview</span>
                </Link>
                <Link
                  href="/dashboard"
                  className="rounded-xl border border-border-default bg-surface px-6 py-3.5 text-base font-medium text-zincText-primary shadow-xs transition hover:-translate-y-0.5 hover:bg-surface-hover"
                >
                  View Candidate Dashboard
                </Link>
              </div>
            </HeroItem>

            <HeroItem delay={0.45}>
              <div className="mx-auto mt-16 max-w-2xl rounded-2xl border border-border-subtle bg-surface p-6 text-left shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white">
                      <span className="animate-pulse-ring absolute inset-0 rounded-full bg-primary" />
                      <Mic className="relative h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-zincText-primary">Interviewer is asking</p>
                      <p className="text-xs text-zincText-muted">Question 2 of 5 · Example</p>
                    </div>
                  </div>
                  <div aria-hidden className="flex h-8 items-center gap-1">
                    {[0, 0.15, 0.3, 0.45, 0.6].map((d) => (
                      <span
                        key={d}
                        className="animate-wave h-full w-1 rounded-full bg-primary"
                        style={{ animationDelay: `${d}s` }}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-5 rounded-xl bg-surface-secondary p-4 text-sm leading-relaxed text-zincText-primary">
                  “Tell me about a time you had to debug a problem in production. How did you find the cause?”
                </p>
              </div>
            </HeroItem>
          </div>
        </section>

        <section className="border-y border-border-subtle bg-surface">
          <Stagger className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-6 py-12 text-center md:grid-cols-4">
            {stats.map((s) => (
              <StaggerItem key={s.label}>
                <p className="text-4xl font-semibold text-primary">
                  <CountUp to={s.value} suffix={s.suffix} />
                </p>
                <p className="mt-1 text-sm text-zincText-secondary">{s.label}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-16 md:py-24">
          <Reveal className="text-center">
            <h2 className="text-2xl font-semibold text-zincText-primary md:text-3xl">Everything you need to get interview-ready</h2>
            <p className="mt-2 text-zincText-secondary">Practise, get feedback and improve, all in one place.</p>
          </Reveal>

          <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <StaggerItem key={title}>
                <div className="h-full rounded-2xl border border-border-subtle bg-surface p-6 transition hover:border-primary-border hover:shadow-md">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-zincText-primary">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zincText-secondary">{text}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

        <section id="how-it-works" className="scroll-mt-20 border-y border-border-subtle bg-surface py-16 md:py-24">
          <div className="mx-auto max-w-5xl px-6">
            <Reveal className="text-center">
              <h2 className="text-2xl font-semibold text-zincText-primary md:text-3xl">How it works</h2>
              <p className="mt-2 text-zincText-secondary">Four simple steps, repeated until you feel ready.</p>
            </Reveal>

            <Stagger className="mt-14 grid gap-8 md:grid-cols-4">
              {steps.map((s) => (
                <StaggerItem key={s.n}>
                  <div className="text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-semibold text-white shadow-sm">{s.n}</div>
                    <h3 className="mt-4 text-base font-semibold text-zincText-primary">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-zincText-secondary">{s.text}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <Reveal className="text-center">
              <h2 className="text-2xl font-semibold text-zincText-primary md:text-3xl">The Closed-Loop Skill Mastery Engine</h2>
              <p className="mt-2 text-zincText-secondary">We don’t just score your answers — we teach you how to fix your weaknesses.</p>
            </Reveal>

            <Stagger className="mt-14 grid gap-8 md:grid-cols-3">
              <StaggerItem>
                <div className="h-full rounded-2xl border border-border-subtle bg-surface p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary"><Mic className="h-5 w-5" /></div>
                  <h3 className="mt-4 text-lg font-semibold text-zincText-primary">1. Adaptive Voice Simulation</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zincText-secondary">Experience natural voice turn-taking with live transcripts. The AI probes deeper on strong answers and clarifies vague concepts.</p>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="h-full rounded-2xl border border-border-subtle bg-surface p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-status-warning-soft text-status-warning"><Target className="h-5 w-5" /></div>
                  <h3 className="mt-4 text-lg font-semibold text-zincText-primary">2. Granular Skill Gap Detection</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zincText-secondary">Objective evaluations measure technical accuracy, problem solving, and speech delivery (filler words, pacing) with zero pseudo-science.</p>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="h-full rounded-2xl border border-border-subtle bg-surface p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-status-success-soft text-status-success"><Award className="h-5 w-5" /></div>
                  <h3 className="mt-4 text-lg font-semibold text-zincText-primary">3. Remedial Learning & Re-Test</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zincText-secondary">Direct links from detected weaknesses to interactive micro-lessons and scenario quizzes, followed by targeted re-interviews.</p>
                </div>
              </StaggerItem>
            </Stagger>
          </div>
        </section>

        <section className="border-y border-border-subtle bg-surface py-16 md:py-24">
          <div className="mx-auto grid max-w-5xl items-center gap-12 px-6 md:grid-cols-2">
            <Reveal>
              <h2 className="text-2xl font-semibold text-zincText-primary md:text-3xl">See exactly where to improve</h2>
              <p className="mt-3 text-zincText-secondary">Each practice round ends with a breakdown by skill area, so you spend your time on what matters most.</p>
              <Link href="/interview/new" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary transition-all hover:gap-3">
                Try a practice round <Zap className="h-4 w-4" />
              </Link>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="space-y-5 rounded-2xl border border-border-subtle bg-app p-6 shadow-md">
                <p className="text-xs font-medium uppercase tracking-wide text-zincText-muted">Example scorecard</p>
                <ScoreBar label="Technical accuracy" value={82} />
                <ScoreBar label="Problem solving" value={68} />
                <ScoreBar label="Delivery & clarity" value={74} />
              </div>
            </Reveal>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6 py-16 md:py-24">
          <Reveal className="text-center">
            <h2 className="text-2xl font-semibold text-zincText-primary md:text-3xl">Built for every candidate</h2>
          </Reveal>
          <Stagger className="mt-12 grid gap-6 md:grid-cols-3">
            {audiences.map(({ icon: Icon, title, text }) => (
              <StaggerItem key={title}>
                <div className="h-full rounded-2xl border border-border-subtle bg-surface p-6 text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary"><Icon className="h-5 w-5" /></div>
                  <h3 className="mt-4 text-base font-semibold text-zincText-primary">{title}</h3>
                  <p className="mt-2 text-sm text-zincText-secondary">{text}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

        <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-6 pb-16 md:pb-24">
          <Reveal className="text-center">
            <h2 className="text-2xl font-semibold text-zincText-primary md:text-3xl">Common questions</h2>
          </Reveal>
          <Reveal delay={0.1} className="mt-10 space-y-3">
            {faqs.map((f) => (
              <FaqItem key={f.question} question={f.question} answer={f.answer} />
            ))}
          </Reveal>
        </section>

        <section className="px-6 pb-20">
          <Reveal>
            <div className="mx-auto max-w-4xl rounded-3xl bg-primary px-8 py-14 text-center text-white shadow-lg">
              <h2 className="text-2xl font-semibold md:text-3xl">Ready for your next interview?</h2>
              <p className="mx-auto mt-3 max-w-xl text-white/80">Start a practice round now and see how far a few sessions can take you.</p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link href="/interview/new" className="rounded-xl bg-white px-6 py-3 text-sm font-medium text-primary transition hover:-translate-y-0.5">Start Practice</Link>
                <Link href="/login" className="rounded-xl border border-white/40 px-6 py-3 text-sm font-medium text-white transition hover:bg-white/10">Sign in</Link>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-border-subtle bg-app py-8 text-center text-xs text-zincText-muted">
        <p>© 2026 Interview AI. All rights reserved. Private & Confidential.</p>
      </footer>
    </div>
  );
}
