# Frontend Architecture & Information Architecture — Interview AI

**Document Version:** 2.0.0  
**Status:** Approved Frontend Architecture (Phase 2)  
**Author:** Lead Product Architect & Senior Full-Stack Engineer  

---

## 1. Multi-App Monorepo Frontend Architecture

The frontend consists of two dedicated Next.js applications sharing types, validation schemas, and UI design tokens:

```
interview-ai/
├── apps/
│   ├── web/    (Candidate Web Portal - Next.js App Router, Port 3000)
│   └── admin/  (Admin Management Portal - Next.js App Router, Port 3001)
├── packages/
│   ├── types/       (Shared TypeScript domain models & DTOs)
│   ├── validation/  (Shared Zod request/response validation schemas)
│   └── config/      (Shared Tailwind config, ESLint, TypeScript presets)
```

---

## 2. Candidate Web App Information Architecture (`apps/web`)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       CANDIDATE WEB APP MAP                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [PUBLIC MARKETING & AUTH]                                                  │
│  ├── / (Landing Page: Value proposition, How it Works, Feature Showcase)    │
│  ├── /login (Candidate Sign In)                                             │
│  ├── /register (Candidate Account Creation)                                 │
│  └── /onboarding (3-Step Goal, Role, Experience & Skill Setup)              │
│                                                                             │
│  [CORE PLATFORM - TOP NAVIGATION LAYOUT]                                    │
│  ├── /dashboard (Aggregated metrics, active skill gaps, quick interview)    │
│  │                                                                          │
│  ├── /interviews                                                            │
│  │   ├── /interviews (Session history, chronological scorecards)            │
│  │   ├── /interviews/new (Setup wizard: Type, Difficulty, Topics, Duration) │
│  │   ├── /interviews/[id]/result (Multi-dimensional scorecard & skill gaps) │
│  │   └── /interviews/[id]/details (Detailed transcript & audit review)      │
│  │                                                                          │
│  ├── /learning                                                              │
│  │   ├── /learning (Personalized skill remediation roadmaps & course tracks)│
│  │   ├── /learning/courses/[slug] (Course curriculum & module index)        │
│  │   ├── /learning/lessons/[slug] (Interactive lesson reader with code)     │
│  │   └── /learning/quizzes/[id] (Remedial scenario quiz with instant keys)  │
│  │                                                                          │
│  ├── /progress (Historical skill mastery radar, score progression chart)    │
│  ├── /profile (Career target, primary skills, target company tier)          │
│  └── /settings (Microphone selector, audio test, notification preferences)  │
│                                                                             │
│  [DISTRACTION-FREE LIVE INTERVIEW STUDIO]                                   │
│  └── /interview/[id] (Immersive duplex voice room, AI presence, transcript) │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Screen-by-Screen Detailed Wireframe Specs

### Screen 1: Dashboard (`/dashboard`)
- **Header:** Personalized greeting ("Welcome back, Alex"), Target Role Badge ("Target: Senior Backend Node.js"), Overall Readiness Index ("78% MNC Ready").
- **Primary Action Bar:** Single high-contrast primary button `[ Start New Mock Interview ]` + `[ Continue Skill Remediation ]`.
- **Active Skill Gap Callouts:** 2–3 cards highlighting top gaps identified in recent interviews with direct `Fix in 15 mins ->` action links.
- **Recent Interview Summary Feed:** Clean list of recent mock sessions with date, type, score badge, and drill-down link.

### Screen 2: Interview Setup Wizard (`/interviews/new`)
- **Step 1 — Interview Category:** Technical, HR Behavioral, System Design, or Mixed Round.
- **Step 2 — Seniority & Difficulty:** Junior (0–2 YOE), Mid-Level (3–5 YOE), Senior (5+ YOE), or MNC Bar Raiser.
- **Step 3 — Focus Topics:** Multi-select pills pre-populated from user profile with custom search (e.g., *React Reconciliation, PostgreSQL Locking, Node.js Streams*).
- **Step 4 — Duration:** 15 Minutes (Sprint), 30 Minutes (Standard), 45 Minutes (Deep Dive).
- **CTA:** `[ Enter Live Interview Studio ]` (Performs instant audio permission verification).

### Screen 3: Live Interview Studio (`/interview/[id]`)
- **Immersive Mode:** Navigation bar and sidebars are completely stripped out.
- **Top Bar:** Platform branding, Interview Title, Live Countdown Timer (`24:15 remaining`), Connection Status (`● Connected`), `[ End Interview ]` button with confirmation modal.
- **Central Stage:**
  - AI Presence visualizer with smooth Framer Motion states (`LISTENING`, `THINKING`, `SPEAKING`).
  - Active question prompt card.
- **Lower Stage:** Editorial conversation transcript stream updating live with synchronized finalized utterances and interim preview text.
- **Bottom Bar:** Microphone toggle (`Mute/Unmute`), Live Audio Level Meter (RMS waveform), Audio Device Switcher.

### Screen 4: Scorecard & Results (`/interviews/[id]/result`)
- **Hero Section:** Total Overall Score (Large circular radial ring, 0–100), Target Role benchmark comparison.
- **Metric Breakdown Grid:**
  - Technical Accuracy (0–100)
  - Answer Depth & Nuance (0–100)
  - Logical Structure (0–100)
  - Communication Delivery (Pacing WPM, filler word count)
  - Problem Solving (0–100)
- **Strengths & Weaknesses:** Bulleted actionable findings.
- **Identified Skill Gaps & Direct Remediation:**
  - Card list of detected gaps mapped to concrete Learning Service lessons with one-click navigation (`[ Start Remedial Lesson ]`).

### Screen 5: Interactive Lesson & Scenario Quiz (`/learning/lessons/[slug]` & `/learning/quizzes/[id]`)
- **Lesson Reader:** Clean Markdown typography, syntax-highlighted code blocks, architecture diagrams, key takeaways.
- **Scenario Quiz:** 3–5 high-yield multiple-choice questions testing the exact concept failed during the mock interview, followed by instant explanations and mastery score recalculation.

---

## 4. Admin Web App Information Architecture (`apps/admin`)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         ADMIN WEB APP MAP                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [ADMIN AUTH]                                                               │
│  └── /login (Admin credential authentication)                               │
│                                                                             │
│  [ADMIN PORTAL - SIDEBAR NAVIGATION LAYOUT]                                 │
│  ├── /dashboard (System health, concurrent voice rooms, total interviews)   │
│  │                                                                          │
│  ├── /users (Candidate user list, status toggle, profile audits)            │
│  │   └── /users/[id] (Candidate detail, interview logs, skill mastery)      │
│  │                                                                          │
│  ├── /interviews (All candidate interview sessions, audit transcripts)      │
│  │   └── /interviews/[id] (Full message evaluations & AI prompt log)        │
│  │                                                                          │
│  ├── /questions (Question bank repository, topic tagging, criteria keys)    │
│  │                                                                          │
│  ├── /learning                                                              │
│  │   ├── /learning/skills (Skill taxonomy editor: codes, categories)        │
│  │   ├── /learning/courses (Course, module, and lesson Markdown editor)     │
│  │   └── /learning/quizzes (Quiz questions, options, and explanation keys)  │
│  │                                                                          │
│  ├── /ai-config                                                             │
│  │   ├── /ai-config/prompts (System prompt templates & version diffs)       │
│  │   └── /ai-config/sandbox (Interactive live prompt testing studio)        │
│  │                                                                          │
│  └── /settings (API provider keys, rate limit policies, system logs)        │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. State Management & Real-Time Hook Patterns

### 5.1 Real-Time Live Interview WebSocket Hook (`useVoiceInterview`)
```typescript
interface UseVoiceInterviewOptions {
  interviewId: string;
  token: string;
  onTranscriptFinal: (message: TranscriptMessage) => void;
  onStateChange: (state: 'LISTENING' | 'THINKING' | 'SPEAKING') => void;
  onError: (error: Error) => void;
}

export function useVoiceInterview({
  interviewId,
  token,
  onTranscriptFinal,
  onStateChange,
  onError,
}: UseVoiceInterviewOptions) {
  // 1. Manages WebSocket connection lifecycle
  // 2. Captures audio via Web Audio API AudioWorklet
  // 3. Emits AUDIO_CHUNK and INTERRUPT events
  // 4. Decodes incoming AI_AUDIO_CHUNK packets into AudioBufferSourceNode
  // 5. Provides reactive state: connectionState, isMuted, rmsLevel, sessionTime
}
```

### 5.2 Global Auth & Profile State
- Managed via lightweight React Context / Zustand store synchronized with short-lived JWT access tokens and automated refresh token interceptor.
