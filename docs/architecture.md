# System Architecture Document — Interview AI

**Document Version:** 1.0.0  
**Status:** Approved Architecture Blueprint (Phase 1)  

---

## 1. High-Level Architecture Topology

Interview AI is built on a modular, loosely coupled **Microservices Architecture** running in containerized environments orchestrated via Docker and Docker Compose for development and production.

```
                              ┌────────────────────────┐
                              │  Candidate Web App     │ (Next.js, Light Theme, Top Nav)
                              │  Admin Web App         │ (Next.js, Light Theme, Sidebar Nav)
                              └───────────┬────────────┘
                                          │ HTTPS / WSS
                                          ▼
                              ┌────────────────────────┐
                              │      API Gateway       │ (Port 4000)
                              │ Reverse Proxy, Auth,   │
                              │ Rate Limit, WS Router  │
                              └───────────┬────────────┘
                                          │
                ┌─────────────────────────┼─────────────────────────┐
                │                         │                         │
                ▼                         ▼                         ▼
      ┌──────────────────┐      ┌──────────────────┐      ┌──────────────────┐
      │ Identity Service │      │Interview Service │      │ Learning Service │
      │   (Port 4001)    │      │   (Port 4002)    │      │   (Port 4004)    │
      └─────────┬────────┘      └─────────┬────────┘      └─────────┬────────┘
                │                         │                         │
                ▼                         ▼                         ▼
      ┌──────────────────┐      ┌──────────────────┐      ┌──────────────────┐
      │   identity_db    │      │   interview_db   │      │   learning_db    │
      │   (PostgreSQL)   │      │   (PostgreSQL)   │      │   (PostgreSQL)   │
      └──────────────────┘      └──────────────────┘      └──────────────────┘
                                          │
                                          │ Inter-Service REST / Triggers
                                          ▼
                                ┌──────────────────┐
                                │ AI+Voice Service │ (Port 4003 - HTTP + WSS)
                                │ Duplex STT/TTS,  │
                                │ LLM Conversation │
                                └─────────┬────────┘
                                          │
                         ┌────────────────┴────────────────┐
                         │                                 │
                         ▼                                 ▼
               ┌──────────────────┐              ┌──────────────────┐
               │   ai_voice_db    │              │      Redis       │
               │   (PostgreSQL)   │              │ Ephemeral State, │
               └──────────────────┘              │ Realtime Audio   │
                                                 │ Buffers & Cache  │
                                                 └──────────────────┘
```

---

## 2. Four-Service Breakdown & Responsibilities

### Service 1: Identity Service (Port 4001)
- **Primary Domain:** User identity, authentication, authorization, session management, and candidate profile management.
- **Key Responsibilities:**
  - Secure registration, credential validation, Argon2id/Bcrypt password hashing.
  - JWT token generation (Access Token: 15m; Refresh Token: 7d with rotation).
  - Role-Based Access Control (`candidate`, `admin`, `system`).
  - Candidate profile maintenance: target role, experience band, declared skills, company tier preferences, career goals.
  - User preference configurations (audio device preferences, notifications).
- **Data Boundary:** Strictly owns `identity_db`.

### Service 2: Interview Service (Port 4002)
- **Primary Domain:** Interview session lifecycle, configuration, question orchestration, answer persistence, and aggregate scorecard records.
- **Key Responsibilities:**
  - Interview creation and parameter validation (Role, Type, Level, Duration, Topics).
  - Lifecycle state machine: `CREATED` → `READY` → `IN_PROGRESS` → `PAUSED` → `COMPLETED` → `EVALUATED`.
  - Question bank storage and session-specific question linking.
  - Aggregating finalized transcript turns and evaluation results from the AI+Voice service.
  - Querying historical candidate interview summaries and detailed audit reports.
- **Data Boundary:** Strictly owns `interview_db`. Does **not** contain LLM streaming logic.

### Service 3: AI + Voice Service (Port 4003)
- **Primary Domain:** Low-latency real-time voice streaming, duplex conversation management, speech-to-text (STT), text-to-speech (TTS), LLM prompt steering, adaptive turn-taking, and evaluation generation.
- **Key Responsibilities:**
  - Ingress/Egress WebSocket/WebRTC audio streaming sessions.
  - Turn-level Voice Activity Detection (VAD) and Barge-In (interruption) detection.
  - Context retention across multi-turn interview conversations.
  - Adaptive follow-up question logic (probing deeper on vague/strong answers vs. transitioning topics).
  - Real-time live transcript generation and broadcast.
  - Evaluation synthesis: individual turn evaluation and post-interview aggregate scoring + skill-gap identification.
- **Data Boundary:** Strictly owns `ai_voice_db` and utilizes Redis for ephemeral realtime state.

### Service 4: Learning Service (Port 4004)
- **Primary Domain:** Skill taxonomy, instructional topics, modular courses, lessons, interactive quizzes, user learning progress, and remedial recommendations.
- **Key Responsibilities:**
  - Managing structured skill graphs: Skill → Topic → Course → Module → Lesson → Quiz.
  - Tracking candidate learning progress (completion % of lessons, quiz scores, concept mastery).
  - Skill Gap Remediation Engine: receives identified skill gap IDs from interview evaluations and computes tailored learning paths.
  - Providing quiz validation and instant pedagogical explanation feedback.
- **Data Boundary:** Strictly owns `learning_db`.

---

## 3. Service-to-Service Communication Patterns

### Rule 1: Zero Cross-Service Database Access
Under no circumstances may any service connect to or query a database owned by another service. Cross-service data references are maintained purely via immutable UUIDs (`user_id`, `interview_id`, `conversation_id`, `skill_id`).

### Rule 2: Synchronous REST for Command & Query
Services communicate over internal HTTP REST APIs protected by service-to-service internal API keys or internal JWT tokens.

```
Example 1: Interview Creation Flow
[Candidate Web App] 
     │ POST /api/v1/interviews
     ▼
[API Gateway] (Validates Candidate JWT, injects X-User-Id)
     │ Forward to Interview Service
     ▼
[Interview Service]
     │ Validates parameters, checks User Profile via Identity Service (GET /internal/users/:id)
     │ Generates Interview Entity (id: int_123, state: CREATED)
     ▼
[Response to Client with Interview Session Metadata]
```

```
Example 2: Real-time Live Interview Session Start
[Candidate Web App]
     │ Connects to WSS /ws/voice/interviews/:interviewId?token=jwt
     ▼
[API Gateway] (Validates token, proxies WebSocket)
     │ WebSocket Handshake
     ▼
[AI + Voice Service]
     │ Fetches interview config from Interview Service (GET /internal/interviews/:id)
     │ Initializes conversation session (conv_456) in Redis & ai_voice_db
     │ Signals Interview Service (PATCH /internal/interviews/:id/state -> IN_PROGRESS)
     │ Begins voice greeting streaming to Candidate
```

```
Example 3: Post-Interview Evaluation & Learning Loop
[AI + Voice Service] (Interview concludes or timer expires)
     │ Synthesizes full session transcript & generates Multi-Metric Evaluation & Skill Gaps
     │ POST /internal/interviews/:id/results (Saves scores, strengths, weaknesses to interview_db)
     │ PATCH /internal/interviews/:id/state -> EVALUATED
     │ GET /internal/learning/recommendations?skillGaps=pg_indexing,react_reconciliation
     ▼
[Learning Service]
     │ Returns tailored lesson/quiz recommendation objects to attach to final report
```

---

## 4. API Gateway Responsibilities (Port 4000)

The API Gateway acts as the secure single point of entry for Candidate and Admin web applications:
1. **Request Routing:**
   - `/api/v1/auth/*`, `/api/v1/users/*`, `/api/v1/profiles/*` → Identity Service
   - `/api/v1/interviews/*`, `/api/v1/questions/*` → Interview Service
   - `/api/v1/learning/*`, `/api/v1/skills/*`, `/api/v1/quizzes/*` → Learning Service
   - `/api/v1/ai-config/*`, `/api/v1/prompts/*` → AI + Voice Service
   - `/api/v1/admin/*` → Dispatches to target microservices verifying `role: admin`
   - `/ws/voice/*` → Upgrades and transparently proxies duplex WebSocket connections to AI+Voice Service
2. **JWT Authentication & Claims Propagation:** Verifies access token signatures at the edge, extracts `userId`, `role`, `email`, and attaches trusted headers (`x-user-id`, `x-user-role`) to downstream internal requests.
3. **Rate Limiting & Abuse Prevention:** Redis-backed sliding window rate limiter (e.g. 100 req/min for general REST, 5 concurrent connections for voice).
4. **Security & CORS:** Centralizes CORS configuration, Security Headers (Helmet, CSP, HSTS), and Request ID generation (`x-request-id`) for distributed tracing.

---

## 5. Redis Usage & Real-time State Strategy

Redis is deployed as an in-memory high-throughput data store serving dedicated, non-durable operations:

| Purpose | Description | Key Pattern / TTL |
| :--- | :--- | :--- |
| **Active Voice Session Buffer** | Temporary storage of interim speech chunks, VAD flags, and ongoing utterance buffers before turn finalization. | `session:voice:{interviewId}` (TTL: 2 hours) |
| **Active Turn State Machine** | Tracking current speaker state (`AI_SPEAKING`, `USER_SPEAKING`, `EVALUATING`, `IDLE`). | `session:state:{interviewId}` (TTL: 2 hours) |
| **Token Invalidation Blacklist** | Fast lookup for revoked JWT access tokens during explicit logout or security invalidation. | `auth:blacklist:{jti}` (TTL: remaining token lifetime) |
| **API Rate Limiting** | Sliding window request counts per IP and per authenticated user. | `ratelimit:{ip/userId}:{endpoint}` (TTL: 60s) |
| **Content Caching** | High-read static learning taxonomy and prompt templates. | `cache:learning:skills`, `cache:prompts:{role}:{version}` (TTL: 30 mins) |

---

## 6. Future Message Broker Strategy (Post-MVP)

In the MVP, direct synchronous HTTP internal webhooks and callbacks between services are used. A distributed message broker (e.g. **RabbitMQ** or **Apache Kafka**) will be introduced when:
1. **Concurrent Session Volume Exceeds Single-Process Evaluation Limits:** Offloading heavy multi-turn LLM synthesis to background worker pools.
2. **Audio Waveform Archival & Transcription Post-Processing:** Asynchronous S3 upload, diarization, and long-term acoustic analytics.
3. **Event Analytics Fan-Out:** Publishing business domain events (`InterviewCompletedEvent`, `SkillGapDetectedEvent`, `QuizCompletedEvent`) to multiple consumers (Analytics, Notification engine, CRM).

---

## 7. Security Architecture

1. **Authentication:**
   - Short-lived Access Tokens (15 min expiry, HMAC-SHA256 or RS256).
   - Refresh Tokens stored in secure `HttpOnly`, `SameSite=Strict`, `Secure` cookies with cryptographic rotation.
   - Stored passwords hashed with **Argon2id** with salt.
2. **Network Isolation:** Microservices reside in a private Docker virtual network. Only the API Gateway exposes port 4000 (HTTP/WSS) to the external world.
3. **Input Sanitization & Schema Validation:** Strict runtime validation on all requests using **Zod** across all services.
4. **Data Minimization:** No raw audio data is persisted unless explicitly configured; transcript evaluations store strictly objective, observed behavioral and technical metrics.
