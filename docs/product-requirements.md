# Product Requirements Document (PRD) — Interview AI

**Document Version:** 1.0.0  
**Status:** Approved Architecture Blueprint (Phase 1)  
**Author:** Lead Product Architect & Senior Full-Stack Engineer  

---

## 1. Product Overview & Vision

**Interview AI** is a next-generation, AI-driven voice interview preparation and career readiness platform designed to bridge the gap between theoretical knowledge and high-stakes job interview execution. 

Unlike traditional generic chatbots or static mock interview generators, Interview AI operates a closed-loop **Skill Mastery Engine**:

```
Profile & Career Target
        ↓
Interview Setup & Configuration
        ↓
Live AI Voice Interview (Real-time Turn-Taking + Duplex Audio)
        ↓
Synchronized Editorial Live Transcript
        ↓
Multi-Dimensional Answer Evaluation
        ↓
Granular Skill Gap & Weakness Detection
        ↓
Targeted Learning Modules & Remedial Quizzes
        ↓
Deliberate Practice & Micro-Challenges
        ↓
Measurable Performance Improvement
        ↓
Adaptive Re-Interview
```

### Core Philosophy
1. **Voice-First Realism:** Interviews in the real world happen via spoken conversation. Interview AI prioritizes ultra-low-latency voice interactions with natural conversational turn-taking, pauses, interruptions, and contextual follow-ups.
2. **Actionable Remediation, Not Just Scores:** Generating a score is useless without providing the exact learning pathway to fix the mistake. The platform connects every identified weakness directly to interactive lessons and quizzes.
3. **Strict Scope Discipline:** The platform explicitly **does not** include resume parsing, resume upload, or ATS scoring services. Candidate profiles are structured, self-declared, and refined through actual interview performance.

---

## 2. Target User Personas

| Persona | Core Characteristics | Primary Needs & Pain Points | Target Interview Modes |
| :--- | :--- | :--- | :--- |
| **1. College Students** | Final-year undergraduates, engineering/CS/business students | Lack real interview experience; struggle with articulating fundamental concepts under pressure; nervousness. | Tech Fundamentals, Core DSA/CS Concepts, Campus Placement HR. |
| **2. Freshers & Entry-Level** | 0–1 year experience; job seekers entering the tech market | Need to translate academic projects into industry STAR stories; speech fillers and hesitation; MNC entry screening. | Junior Software Engineer, QA, Data Analyst, Entry Behavioral. |
| **3. Working Professionals** | 2–8+ years experience; preparing for lateral job switches | Need deep technical challenge; system design trade-offs; architectural defense; behavioral leadership scenarios. | Senior Full-Stack, Backend Systems, System Design, Staff Behavioral. |
| **4. Career Changers & Switchers** | Professionals pivoting tech stacks or domains | Needs rapid identification of missing prerequisite knowledge; low confidence in new domain jargon. | Transition-specific Tech tracks, Gap remediation. |
| **5. MNC & Tier-1 Candidates** | Candidates aiming for FAANG, Top Tier Product & Consulting firms | Rigorous multi-round simulation; hard edge cases; high-bar communication and problem-solving evaluation. | MNC Rigorous Technical, System Architecture, Bar Raiser. |

---

## 3. End-to-End User Journeys

### Journey 1: Candidate Onboarding & Profile Definition
1. User registers via Candidate Web App (Email/Password or OAuth).
2. Completes structured onboarding flow:
   - Target Role (e.g., *Frontend Engineer*, *Backend Node.js Engineer*, *Full Stack*, *DevOps*).
   - Experience Level (*Student/Fresher*, *1-3 YOE*, *3-5 YOE*, *5+ YOE*).
   - Core Skills & Technologies (*React, TypeScript, PostgreSQL, Distributed Systems*).
   - Target Company Tier (*Startup, Tier-1 Tech, MNC Service, Enterprise*).
   - Primary Goal (*Immediate job switch in 30 days*, *Campus placements*, *Skill brushing*).
3. System saves candidate profile into Identity Service and initializes personalized dashboard.

### Journey 2: Interview Configuration & Setup
1. Candidate selects "Start New Interview" from dashboard.
2. Configures session parameters:
   - **Interview Type:** Technical, HR, Behavioral, or Mixed.
   - **Focus Topics:** Selects 1 to 4 topics (e.g., *React Internals, Node.js Event Loop, REST API Design*).
   - **Difficulty:** *Easy*, *Medium*, *Hard*, or *MNC Staff*.
   - **Duration:** 15 mins (Sprint), 30 mins (Standard), 45 mins (Comprehensive).
3. Candidate clicks "Enter Interview Room".
4. System creates interview entity (`state: CREATED`) and initiates audio device pre-flight check.

### Journey 3: The Live Voice Interview Studio
1. Candidate enters full-screen, distraction-free interview studio.
2. System initializes WebRTC/WebSocket full-duplex session with AI + Voice Service.
3. Interview transitions to `IN_PROGRESS`.
4. AI Interviewer introduces itself and asks the opening contextual question.
5. The UI displays:
   - Subtle AI state indicator (*Listening*, *Thinking*, *Speaking*).
   - Editorial transcript updating in real-time with finalized utterances.
   - Live session timer and audio level meter.
6. Candidate speaks their answer into microphone. Voice Activity Detection (VAD) detects speech boundaries.
7. AI listens, evaluates candidate completeness, decides whether to probe deeper or move forward, and responds in voice.
8. If the candidate interrupts the AI, the AI immediately halts speech synthesis (Barge-in handling).
9. Candidate or timer triggers conclusion; interview state updates to `COMPLETED`.

### Journey 4: Multi-Dimensional Evaluation & Skill Gap Extraction
1. AI + Voice Service runs full session evaluation synthesis.
2. Evaluates individual message turns and aggregate performance across key criteria:
   - **Technical Accuracy** (Factual correctness, architectural validity).
   - **Depth & Nuance** (Edge case handling, trade-off understanding).
   - **Answer Structure** (Clarity, logical progression, STAR format where applicable).
   - **Communication Delivery** (Observable signals: filler rate, pacing, structure; no pseudo-scientific emotion claims).
   - **Problem Solving** (Approach articulation, adaptability).
3. Identifies concrete **Skill Gaps** (e.g., *Weakness in PostgreSQL indexing & execution plans*).
4. Persists results to Interview Service (`state: EVALUATED`).

### Journey 5: Remedial Learning & Targeted Practice Loop
1. Candidate views comprehensive Scorecard & Performance Breakdown.
2. Scorecard highlights identified skill gaps with direct "Fix This Gap" callouts.
3. Candidate clicks a skill gap and is navigated to Learning Service module:
   - Reads targeted lesson content.
   - Completes interactive concept quiz.
   - Practices rapid flash challenges.
4. Learning Service updates candidate's skill mastery index.
5. Dashboard recommends a targeted 15-minute follow-up interview specifically testing the remediated skill.

### Journey 6: Admin Content & Model Governance
1. Admin logs into Admin Web App.
2. Manages learning taxonomy: Skills, Topics, Courses, Lessons, Quizzes.
3. Manages and versions AI interview prompt templates per role/level.
4. Monitors platform analytics: session completion rates, drop-offs, latency metrics, common industry skill gaps.

---

## 4. MVP vs. Future Scope

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                MVP SCOPE                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│ • Candidate Web App (Next.js, Tailwind, Light Theme, Top Nav)              │
│ • Admin Web App (Next.js, Tailwind, Light Theme, Sidebar Nav)               │
│ • 4 Core Microservices: Identity, Interview, AI + Voice, Learning          │
│ • API Gateway (Reverse proxy, JWT validation, WS upgrade, Rate limiting)    │
│ • PostgreSQL isolated schemas + Redis caching & realtime session storage   │
│ • Low-Latency Duplex Voice Engine (STT -> LLM Stream -> TTS)               │
│ • Live Synchronized Editorial Transcript                                    │
│ • Adaptive Interview Intelligence (Dynamic probe vs. pivot logic)          │
│ • Comprehensive Evaluation Engine with Metric Scores & Skill Gap Extraction │
│ • Complete Learning System: Skills, Topics, Lessons, Quizzes, Recommendations│
│ • Docker & Docker Compose development orchestration                         │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            FUTURE SCOPE (POST-MVP)                          │
├─────────────────────────────────────────────────────────────────────────────┤
│ • Distributed Message Broker (RabbitMQ/Kafka) for extreme-scale async jobs  │
│ • Persistent Audio S3 Recording Archival & Timestamped Voice Playback       │
│ • Enterprise & University B2B Batch Administration                          │
│ • Live Collaborative Coding / Whiteboard Pad integration                   │
│ • Multi-language interview tracks (e.g., Spanish, German, Japanese)        │
│ • Custom Company Simulation Packs (Google, Amazon, Meta, Microsoft tracks)  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Functional Requirements Summary

### 5.1 Identity & Access Management
- **FR-ID-01:** Email/Password registration with secure password hashing (Argon2id/Bcrypt).
- **FR-ID-02:** Short-lived JWT Access Tokens (15 mins) + Secure HttpOnly Refresh Tokens (7 days) with rotation.
- **FR-ID-03:** Candidate onboarding profile management (Role, Experience, Skills, Career Goals).
- **FR-ID-04:** Role-Based Access Control (`candidate`, `admin`, `system`).
- **FR-ID-05:** Account settings, security management, and session invalidation.

### 5.2 Interview Management
- **FR-IN-01:** Interview session creation with custom parameterization (Type, Role, Level, Duration, Topics).
- **FR-IN-02:** Strict lifecycle state machine (`CREATED`, `READY`, `IN_PROGRESS`, `PAUSED`, `COMPLETED`, `EVALUATED`).
- **FR-IN-03:** Question and answer transcript linking and session metadata storage.
- **FR-IN-04:** Historical interview session archive with search, filter, and drill-down review.

### 5.3 AI & Real-Time Voice
- **FR-AI-01:** Full-duplex real-time voice streaming with sub-second response latency.
- **FR-AI-02:** Speech-to-Text (STT) with high precision for diverse accents (including Indian English) and technical terminology.
- **FR-AI-03:** Text-to-Speech (TTS) with natural prosody, breathing pauses, and professional conversational pacing.
- **FR-AI-04:** Voice Activity Detection (VAD) and Barge-In support (instant TTS cancellation on candidate speech).
- **FR-AI-05:** Adaptive interviewer behavior: Context retention, intelligent follow-up generation based on answer quality, smooth topic transitions, and structured closing.
- **FR-AI-06:** Live transcript streaming with speaker attribution (`AI` vs `Candidate`).

### 5.4 Evaluation & Skill Gap Engine
- **FR-EV-01:** Granular message-level evaluation against technical criteria.
- **FR-EV-02:** Aggregate session evaluation generating:
  - Overall Score (0–100)
  - Technical Accuracy Score (0–100)
  - Communication & Structure Score (0–100)
  - Problem-Solving Score (0–100)
  - Concrete Strengths & Weaknesses
  - Specific Skill Gap identifiers matching the Learning taxonomy.

### 5.5 Learning & Practice System
- **FR-LN-01:** Skill taxonomy hierarchy (Skills → Topics → Courses → Modules → Lessons → Quizzes).
- **FR-LN-02:** Interactive lesson rendering (Markdown, code blocks, visual callouts).
- **FR-LN-03:** Multiple-choice and scenario quizzes with immediate explanation feedback.
- **FR-LN-04:** User progress tracking (Lesson completion, Quiz scores, Skill mastery level).
- **FR-LN-05:** Dynamic recommendation engine mapping interview skill gaps to targeted learning paths.

### 5.6 Admin Governance
- **FR-AD-01:** Candidate and interview oversight dashboards with aggregate telemetry.
- **FR-AD-02:** Skill taxonomy and learning content CRUD (Courses, Lessons, Quizzes).
- **FR-AD-03:** AI Prompt template management with versioning and sandbox preview.
- **FR-AD-04:** System health, latency, and cost telemetry.

---

## 6. Non-Functional Requirements (NFRs)

| Category | Requirement | Target Metric |
| :--- | :--- | :--- |
| **Performance** | Voice Round-Trip Latency (User stops talking → AI starts talking) | **< 1000ms** (P95 < 1400ms) |
| **Performance** | Live Transcript Latency (Speech utterance → Display on screen) | **< 300ms** |
| **Performance** | Dashboard Page Load (Candidate & Admin) | **LCP < 1.2s, FID < 50ms** |
| **Availability** | Core API Services Availability | **99.9% uptime** |
| **Scalability** | Concurrent active voice interview sessions | Stateless service design capable of horizontal auto-scaling |
| **Security** | Auth & Session Security | Strict HttpOnly cookies, CSRF protection, Helmet headers, Rate limiting |
| **Data Isolation** | Database Service Boundaries | Zero cross-service database access; No cross-service SQL Foreign Keys |
| **Aesthetics** | Visual Design Compliance | Light editorial design system (`#FAFAF9` bg, `#635BFF` accent, Inter/Geist typography, subtle motion) |
