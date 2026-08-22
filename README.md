# Interview AI ✦ AI-Powered Voice Interview & Career Preparation Platform

> A modern, real-time voice interview preparation platform built with **Next.js**, **Node.js TypeScript microservices**, **PostgreSQL**, **Redis**, and **Docker**.

---

## 🎯 Product Overview

**Interview AI** is an intelligent career readiness platform that simulates realistic technical, HR, and behavioral interviews through ultra-low-latency voice conversations. It automatically evaluates answers, detects granular skill gaps, and recommends targeted remedial learning modules and quizzes to help candidates succeed in top-tier MNC and product company interviews.

### Core Closed-Loop Learning Flywheel:
```
Profile & Target Role
        ↓
Interview Configuration (Technical, HR, Behavioral, Mixed)
        ↓
Live AI Voice Interview (Real-Time Turn Taking + Duplex Audio)
        ↓
Synchronized Editorial Live Transcript
        ↓
Multi-Dimensional Evaluation (Technical, Clarity, Structure, Delivery)
        ↓
Skill Gap Detection (e.g. Postgres MVCC, React Reconciliation)
        ↓
Targeted Learning Modules & Remedial Quizzes
        ↓
Deliberate Practice & Measurable Improvement
        ↓
Adaptive Re-Interview
```

---

## 🏛️ System Architecture

- **Candidate Web App:** Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion (Light Theme, Top Nav).
- **Admin Web App:** Next.js (App Router), React, TypeScript, Tailwind CSS (Light Theme, Sidebar Nav).
- **Backend Services:**
  1. **Identity Service (`:4001`):** Auth, JWT access & refresh tokens, Candidate profile, RBAC.
  2. **Interview Service (`:4002`):** Lifecycle state machine, Question banks, Session history, Final scorecards.
  3. **AI + Voice Service (`:4003`):** Duplex voice streaming (STT/TTS), VAD, Barge-in handling, Adaptive LLM interviewer.
  4. **Learning Service (`:4004`):** Skill taxonomy, Courses, Interactive lessons, Scenario quizzes, Remediation roadmaps.
- **API Gateway (`:4000`):** Ingress proxy, JWT claims injection, rate limiting, WebSocket upgrade router.
- **Data Layer:** Isolated PostgreSQL databases (`identity_db`, `interview_db`, `ai_voice_db`, `learning_db`) + Redis.

---

## 📚 Architectural Documentation Suite

Detailed blueprints and architectural specifications are maintained in the [`docs/`](./docs) directory:

- 📄 [Product Requirements Document (PRD)](./docs/product-requirements.md)
- 🏗️ [System Architecture & Service Boundaries](./docs/architecture.md)
- 🗄️ [Database Architecture & Entity Models](./docs/database.md)
- 🔌 [API Contracts & WebSocket Protocols](./docs/api-contracts.md)
- 🖥️ [Frontend Architecture (Candidate & Admin)](./docs/frontend-architecture.md)
- 🎨 [Design System & Semantic Tokens](./docs/design-system.md)
- 🎙️ [Voice Architecture & Provider Evaluation](./docs/voice-architecture.md)
- 🧠 [AI Architecture & Prompt Engineering](./docs/ai-architecture.md)
- 🐳 [Deployment & Infrastructure Blueprint](./docs/deployment.md)
- 🗺️ [17-Phase Development Roadmap](./docs/development-phases.md)

---

## 🚀 Development Roadmap

- [x] **Phase 1:** Product + Architecture Foundation (Complete)
- [ ] **Phase 2:** Design System + UI Architecture
- [ ] **Phase 3:** Repository & Docker Infrastructure Setup
- [ ] **Phase 4:** Database Architecture & Migrations
- [ ] **Phase 5:** Identity Service
- [ ] **Phase 6:** Interview Service
- [ ] **Phase 7:** AI + Voice Infrastructure
- [ ] **Phase 8:** AI Interview Intelligence
- [ ] **Phase 9:** Multi-Dimensional Evaluation Engine
- [ ] **Phase 10:** Learning Service
- [ ] **Phase 11:** Candidate Web App
- [ ] **Phase 12:** Admin Web App
- [ ] **Phase 13:** Full Integration
- [ ] **Phase 14:** Comprehensive Testing & Resiliency
- [ ] **Phase 15:** Security & Production Hardening
- [ ] **Phase 16:** Production Deployment
- [ ] **Phase 17:** Beta & Continuous Iteration

---

## 📄 License
Private & Proprietary — Interview AI. All rights reserved.
