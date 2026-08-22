# Frontend Architecture Document — Interview AI

**Document Version:** 1.0.0  
**Status:** Approved Architecture Blueprint (Phase 1)  

---

## 1. Application Overview

Interview AI contains two dedicated frontend applications built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, and **Framer Motion**:

```
apps/
├── web/    (Candidate Web App - Public Landing, Onboarding, Dashboard, Live Studio, Learning)
└── admin/  (Admin Web App - Candidate Oversight, Question Banks, Course Authoring, AI Prompts)
```

---

## 2. Candidate Web App Architecture (`apps/web`)

### Visual Identity & Navigation
- **Theme:** Clean, modern, editorial **Light Theme** (`#FAFAF9` background, `#FFFFFF` cards, `#635BFF` primary accent).
- **Navigation:** Modern top navigation bar (Logo, Dashboard, Interviews, Learning, Progress, Profile menu) for an airy, consumer-grade professional feel.

### Application Routing Structure:
```
apps/web/src/app/
├── (auth)/
│   ├── login/page.tsx
│   ├── register/page.tsx
│   └── forgot-password/page.tsx
├── (marketing)/
│   └── page.tsx                         # High-converting editorial landing page
├── onboarding/
│   └── page.tsx                         # Step-by-step career goal & skill setup
├── (dashboard)/
│   ├── layout.tsx                       # Top Nav layout
│   ├── dashboard/page.tsx               # Metric cards, quick start, skill gaps, activity
│   ├── interviews/
│   │   ├── page.tsx                     # Interview history & past scorecards
│   │   ├── new/page.tsx                 # Interview configuration wizard
│   │   └── [id]/
│   │       ├── result/page.tsx          # Comprehensive evaluation scorecard
│   │       └── details/page.tsx         # Full transcript & audit drilldown
│   ├── learning/
│   │   ├── page.tsx                     # Skill roadmap & recommended courses
│   │   ├── courses/[slug]/page.tsx      # Course overview & module index
│   │   ├── lessons/[slug]/page.tsx      # Interactive lesson reader
│   │   └── quizzes/[id]/page.tsx        # Remedial scenario quiz
│   ├── progress/page.tsx                # Skill mastery matrix & analytics
│   ├── profile/page.tsx                 # Candidate profile & career target settings
│   └── settings/page.tsx                # Audio device calibration & account settings
└── interview/
    └── [id]/page.tsx                    # Immersive, distraction-free Live Interview Studio
```

---

## 3. The Live Voice Interview Studio (`/interview/[id]`)

The Live Interview Studio is the flagship screen of the platform. When entered, all global dashboard headers and distractions are stripped away.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ✦ INTERVIEW AI  |  Senior Backend Node.js Technical Interview    ⏱ 18:42  [End]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│                        ┌────────────────────────┐                           │
│                        │      AI PRESENCE       │                           │
│                        │   (Minimal Waveform/   │                           │
│                        │    Breathing State)    │                           │
│                        │   ● Listening / Speak  │                           │
│                        └────────────────────────┘                           │
│                                                                             │
│ ─────────────────────────────────────────────────────────────────────────── │
│                        LIVE EDITORIAL TRANSCRIPT                            │
│                                                                             │
│ AI                                                                          │
│ "Could you explain the difference between the microtask queue and the      │
│ macrotask queue in the Node.js event loop?"                                 │
│                                                                             │
│ YOU                                                                         │
│ "Microtasks like process.nextTick and Promise callbacks are executed        │
│ immediately after the current operation finishes, before moving to the      │
│ next phase of the libuv event loop..."                                      │
│                                                                             │
│ AI                                                                          │
│ "That's accurate. What happens if a microtask recursively enqueues another  │
│ microtask?"                                                                 │
│                                                                             │
│ ─────────────────────────────────────────────────────────────────────────── │
│                [🎙️ Mute]   [● Audio Meter: |||||....]   [⚙️ Devices]        │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Key UI Subsystems:
1. **AI Presence Visual:** Minimalist animated indicator with three discrete motion states:
   - `LISTENING`: Subtle slow breathing pulse reacting softly to candidate volume.
   - `THINKING`: Gentle undulating wave animation indicating LLM processing.
   - `SPEAKING`: Responsive frequency bars synchronized with incoming TTS audio packets.
2. **Editorial Conversation Stream:** Clean typography layout with clear speaker tags (`AI` vs `YOU`), subtle hair-thin dividers, and real-time word streaming. Chat bubbles are explicitly avoided.
3. **Audio Pre-flight Check:** Automatic microphone permission and RMS level verification before transitioning session to `IN_PROGRESS`.

---

## 4. Admin Web App Architecture (`apps/admin`)

### Navigation & Layout
- **Theme:** Structured Light Theme with dense typography and data tables.
- **Navigation:** Fixed collapsible left sidebar navigation.

### Admin Routing Structure:
```
apps/admin/src/app/
├── login/page.tsx
├── (dashboard)/
│   ├── layout.tsx                       # Sidebar + Top Header layout
│   ├── dashboard/page.tsx               # System metrics, active sessions, error rates
│   ├── users/
│   │   ├── page.tsx                     # Candidate search, roles, status
│   │   └── [id]/page.tsx                # Candidate profile & interview audit history
│   ├── interviews/
│   │   ├── page.tsx                     # Live & historical interview monitoring
│   │   └── [id]/page.tsx                # Transcript inspection & evaluation review
│   ├── questions/page.tsx               # Question bank CRUD & difficulty tagging
│   ├── learning/
│   │   ├── skills/page.tsx              # Skill taxonomy management
│   │   ├── courses/page.tsx             # Course & module editor
│   │   └── quizzes/page.tsx             # Quiz creator with explanation keys
│   ├── ai-config/
│   │   ├── prompts/page.tsx             # System prompt template versioning
│   │   └── sandbox/page.tsx             # AI interviewer testing playground
│   └── settings/page.tsx                # System configuration & API health
```
