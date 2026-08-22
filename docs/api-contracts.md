# API Contracts & Protocols — Interview AI

**Document Version:** 1.0.0  
**Status:** Approved Architecture Blueprint (Phase 1)  

---

## 1. Global API Standards

- **Base URL (Gateway):** `https://api.interviewai.local/api/v1` (Dev) / `https://api.interviewai.com/api/v1` (Prod)
- **Data Format:** JSON (`Content-Type: application/json`)
- **Authentication:** Bearer JWT in `Authorization: Bearer <token>` header or Secure HttpOnly cookie for Web clients.
- **Error Response Standard:**
```json
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Interview with id 550e8400-e29b-41d4-a716-446655440000 not found",
    "details": null
  },
  "timestamp": "2026-08-22T16:30:00Z"
}
```

---

## 2. Identity Service Contracts (`/api/v1/auth`, `/api/v1/users`)

### 2.1 Candidate Registration
- **Endpoint:** `POST /api/v1/auth/register`
- **Request Body:**
```json
{
  "email": "candidate@example.com",
  "password": "SecurePassword123!",
  "full_name": "Alex Johnson"
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "u_987654",
      "email": "candidate@example.com",
      "role": "candidate",
      "status": "active"
    },
    "access_token": "eyJhbGciOi...",
    "expires_in": 900
  }
}
```

### 2.2 Onboarding / Update Profile
- **Endpoint:** `PUT /api/v1/users/me/profile`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
```json
{
  "target_role": "Senior Full-Stack Engineer",
  "experience_level": "mid_3_5",
  "primary_skills": ["React", "Node.js", "TypeScript", "PostgreSQL", "Docker"],
  "target_company_tier": "tier_1",
  "career_goal": "Transitioning to a Tier-1 Product Company within 60 days"
}
```
- **Response (200 OK):** Returns updated candidate profile object.

---

## 3. Interview Service Contracts (`/api/v1/interviews`)

### 3.1 Create Interview Session
- **Endpoint:** `POST /api/v1/interviews`
- **Request Body:**
```json
{
  "title": "Full-Stack System & Node.js Technical Prep",
  "interview_type": "technical",
  "target_role": "Senior Full-Stack Engineer",
  "experience_level": "mid_3_5",
  "difficulty": "hard",
  "duration_minutes": 30,
  "focus_topics": ["Node.js Event Loop", "PostgreSQL Concurrency", "System Design"]
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "interview_id": "int_abc123",
    "state": "CREATED",
    "voice_session_endpoint": "/ws/voice/interviews/int_abc123",
    "created_at": "2026-08-22T16:35:00Z"
  }
}
```

### 3.2 Fetch Interview Scorecard & Skill Gaps
- **Endpoint:** `GET /api/v1/interviews/:id/results`
- **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "interview_id": "int_abc123",
    "state": "EVALUATED",
    "scores": {
      "overall": 82,
      "technical": 80,
      "communication": 85,
      "problem_solving": 81
    },
    "summary": "Solid demonstration of full-stack engineering principles with strong clarity on React internals.",
    "strengths": ["Clear asynchronous programming concepts", "Effective STAR framing"],
    "weaknesses": ["Vague on PostgreSQL locking modes", "Frequent hesitation during system design"],
    "skill_gaps": [
      {
        "skill_code": "postgres_concurrency",
        "name": "PostgreSQL MVCC & Locking",
        "severity": "high",
        "recommended_lesson_slug": "postgres-mvcc-and-locks"
      }
    ]
  }
}
```

---

## 4. Real-Time Voice WebSocket Protocol (`/ws/voice/interviews/:id`)

### Connection Handshake:
- Client connects to: `wss://api.interviewai.local/ws/voice/interviews/int_abc123?token=<JWT>`

### Frame Types & Payloads:

#### Client → Server (Audio Ingest & Controls):
1. **Audio Packet (Binary / Base64 PCM chunk):**
```json
{
  "event": "AUDIO_CHUNK",
  "sequence": 104,
  "payload": "<Base64_Linear16_Audio>"
}
```
2. **Interrupt / Barge-in Event:**
```json
{
  "event": "INTERRUPT_TRIGGERED",
  "timestamp": 1724345710000
}
```
3. **End Session Command:**
```json
{
  "event": "END_INTERVIEW"
}
```

#### Server → Client (Audio Stream, Transcript, States):
1. **AI Presence State:**
```json
{
  "event": "AI_STATE_CHANGE",
  "state": "LISTENING" // "THINKING" | "SPEAKING"
}
```
2. **Interim Transcript (Live Typing Effect):**
```json
{
  "event": "TRANSCRIPT_INTERIM",
  "speaker": "user",
  "text": "In Node.js the event loop..."
}
```
3. **Finalized Transcript (Permanent):**
```json
{
  "event": "TRANSCRIPT_FINAL",
  "speaker": "user",
  "text": "In Node.js, the event loop coordinates asynchronous non-blocking I/O operations through libuv phases."
}
```
4. **AI Audio Chunk Stream:**
```json
{
  "event": "AI_AUDIO_CHUNK",
  "chunk_index": 1,
  "payload": "<Base64_Audio_Data>"
}
```

---

## 5. Learning Service Contracts (`/api/v1/learning`)

### 5.1 Fetch Personalized Remediation Roadmaps
- **Endpoint:** `GET /api/v1/learning/roadmap`
- **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "priority_gaps": [
      {
        "skill_code": "postgres_concurrency",
        "title": "Mastering PostgreSQL MVCC & Locks",
        "course_slug": "postgres-deep-dive",
        "estimated_minutes": 25,
        "quiz_count": 3
      }
    ],
    "overall_mastery": 74
  }
}
```

### 5.2 Submit Quiz Answer
- **Endpoint:** `POST /api/v1/learning/quizzes/:quizId/submit`
- **Request Body:**
```json
{
  "answers": [
    { "question_id": "q_01", "selected_option_index": 2 },
    { "question_id": "q_02", "selected_option_index": 0 }
  ]
}
```
- **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "score": 100,
    "passed": true,
    "explanations": [
      {
        "question_id": "q_01",
        "is_correct": true,
        "explanation": "Row-level locks in PostgreSQL do not block readers due to MVCC snapshot isolation."
      }
    ],
    "updated_skill_mastery": 88
  }
}
```
