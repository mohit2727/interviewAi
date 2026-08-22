# Database Architecture & Entity Models — Interview AI

**Document Version:** 1.0.0  
**Status:** Approved Architecture Blueprint (Phase 1)  

---

## 1. Database Philosophy & Service Isolation

Interview AI utilizes **PostgreSQL** with strict database isolation per microservice.

### Core Rules:
1. **Isolated Data Stores:** Each microservice has its own dedicated PostgreSQL database (`identity_db`, `interview_db`, `ai_voice_db`, `learning_db`).
2. **Zero Cross-Service Foreign Keys:** All cross-service entity associations use standard immutable UUIDs (e.g., `user_id`, `interview_id`, `conversation_id`, `skill_id`) without database-level `REFERENCES` constraints across service boundaries.
3. **Optimized Indexing:** Indexes are designed specifically around query patterns (composite indexes for user filtering, status lookups, and chronological feeds).
4. **Soft Deletion & Auditability:** User data and course structures employ soft deletion (`deleted_at TIMESTAMP NULL`) with timestamps (`created_at`, `updated_at`).

---

## 2. Service 1: Identity Database (`identity_db`)

```
┌─────────────────────────────────┐           ┌─────────────────────────────────┐
│              users              │           │            profiles             │
├─────────────────────────────────┤           ├─────────────────────────────────┤
│ id: UUID (PK)                   │ 1       1 │ id: UUID (PK)                   │
│ email: VARCHAR(255) (UQ)        │───────────│ user_id: UUID (FK -> users.id)  │
│ password_hash: VARCHAR(255)     │           │ full_name: VARCHAR(100)         │
│ role: VARCHAR(20)               │           │ target_role: VARCHAR(100)       │
│ status: VARCHAR(20)             │           │ experience_level: VARCHAR(30)   │
│ email_verified: BOOLEAN         │           │ primary_skills: TEXT[]          │
│ created_at: TIMESTAMPTZ         │           │ target_company_tier: VARCHAR(50)│
│ updated_at: TIMESTAMPTZ         │           │ career_goal: TEXT               │
│ deleted_at: TIMESTAMPTZ (NULL)  │           │ preferences: JSONB              │
└────────────────┬────────────────┘           │ updated_at: TIMESTAMPTZ         │
                 │                            └─────────────────────────────────┘
                 │ 1
                 │
                 │ N
┌────────────────┴────────────────┐
│            sessions             │
├─────────────────────────────────┤
│ id: UUID (PK)                   │
│ user_id: UUID (FK -> users.id)  │
│ refresh_token_hash: VARCHAR(255)│
│ user_agent: VARCHAR(255)        │
│ ip_address: VARCHAR(45)         │
│ expires_at: TIMESTAMPTZ         │
│ revoked_at: TIMESTAMPTZ (NULL)  │
│ created_at: TIMESTAMPTZ         │
└─────────────────────────────────┘
```

### Table Definitions:

#### `users`
- `id`: `UUID` (Primary Key, default `gen_random_uuid()`)
- `email`: `VARCHAR(255)` (Unique, Not Null) — Indexed
- `password_hash`: `VARCHAR(255)` (Not Null)
- `role`: `VARCHAR(20)` (Not Null, default `'candidate'`) — Enum: `candidate`, `admin`, `system`
- `status`: `VARCHAR(20)` (Not Null, default `'active'`) — Enum: `active`, `suspended`, `pending_verification`
- `email_verified`: `BOOLEAN` (Not Null, default `false`)
- `created_at`: `TIMESTAMPTZ` (Not Null, default `NOW()`)
- `updated_at`: `TIMESTAMPTZ` (Not Null, default `NOW()`)
- `deleted_at`: `TIMESTAMPTZ` (Null)
- **Indexes:** `idx_users_email` (Unique), `idx_users_role_status`.

#### `profiles`
- `id`: `UUID` (Primary Key, default `gen_random_uuid()`)
- `user_id`: `UUID` (Unique, Not Null, FK -> `users(id)` ON DELETE CASCADE)
- `full_name`: `VARCHAR(100)` (Not Null)
- `target_role`: `VARCHAR(100)` (Not Null) — e.g., "Frontend Engineer"
- `experience_level`: `VARCHAR(30)` (Not Null) — Enum: `student_fresher`, `junior_1_3`, `mid_3_5`, `senior_5_plus`
- `primary_skills`: `TEXT[]` (Not Null, default `{}`)
- `target_company_tier`: `VARCHAR(50)` (Not Null, default `'tier_1'`)
- `career_goal`: `TEXT` (Null)
- `preferences`: `JSONB` (Not Null, default `{"audio_input": "default", "theme": "light"}`)
- `updated_at`: `TIMESTAMPTZ` (Not Null, default `NOW()`)
- **Indexes:** `idx_profiles_user_id` (Unique), `idx_profiles_target_role`.

#### `sessions`
- `id`: `UUID` (Primary Key, default `gen_random_uuid()`)
- `user_id`: `UUID` (Not Null, FK -> `users(id)` ON DELETE CASCADE)
- `refresh_token_hash`: `VARCHAR(255)` (Not Null)
- `user_agent`: `VARCHAR(255)` (Null)
- `ip_address`: `VARCHAR(45)` (Null)
- `expires_at`: `TIMESTAMPTZ` (Not Null)
- `revoked_at`: `TIMESTAMPTZ` (Null)
- `created_at`: `TIMESTAMPTZ` (Not Null, default `NOW()`)
- **Indexes:** `idx_sessions_user_expires` (`user_id`, `expires_at`), `idx_sessions_token_hash`.

---

## 3. Service 2: Interview Database (`interview_db`)

```
┌──────────────────────────────────────┐           ┌──────────────────────────────────────┐
│             interviews               │ 1       1 │          interview_results           │
├──────────────────────────────────────┤───────────├──────────────────────────────────────┤
│ id: UUID (PK)                        │           │ id: UUID (PK)                        │
│ user_id: UUID (Cross-ref)            │           │ interview_id: UUID (FK -> interviews)│
│ title: VARCHAR(150)                  │           │ overall_score: SMALLINT (0-100)      │
│ interview_type: VARCHAR(30)          │           │ technical_score: SMALLINT (0-100)    │
│ target_role: VARCHAR(100)            │           │ communication_score: SMALLINT (0-100)│
│ experience_level: VARCHAR(30)        │           │ problem_solving_score: SMALLINT      │
│ difficulty: VARCHAR(20)              │           │ summary: TEXT                        │
│ duration_minutes: SMALLINT           │           │ strengths: TEXT[]                    │
│ focus_topics: TEXT[]                 │           │ weaknesses: TEXT[]                   │
│ state: VARCHAR(25)                   │           │ skill_gaps: JSONB                    │
│ started_at: TIMESTAMPTZ (NULL)       │           │ metrics_breakdown: JSONB             │
│ ended_at: TIMESTAMPTZ (NULL)         │           │ created_at: TIMESTAMPTZ              │
│ created_at: TIMESTAMPTZ              │           └──────────────────────────────────────┘
│ updated_at: TIMESTAMPTZ              │
└──────────────────┬───────────────────┘
                   │ 1
                   │
                   │ N
┌──────────────────┴───────────────────┐
│          interview_questions         │
├──────────────────────────────────────┤
│ id: UUID (PK)                        │
│ interview_id: UUID (FK -> interviews)│
│ sequence_order: SMALLINT             │
│ topic: VARCHAR(100)                  │
│ question_text: TEXT                  │
│ expected_criteria: TEXT[]            │
│ difficulty: VARCHAR(20)              │
│ candidate_answer_summary: TEXT (NULL)│
│ score: SMALLINT (NULL)               │
│ created_at: TIMESTAMPTZ              │
└──────────────────────────────────────┘
```

### Table Definitions:

#### `interviews`
- `id`: `UUID` (Primary Key, default `gen_random_uuid()`)
- `user_id`: `UUID` (Not Null) — Cross-service reference to `identity_db.users.id`
- `title`: `VARCHAR(150)` (Not Null)
- `interview_type`: `VARCHAR(30)` (Not Null) — Enum: `technical`, `hr`, `behavioral`, `mixed`
- `target_role`: `VARCHAR(100)` (Not Null)
- `experience_level`: `VARCHAR(30)` (Not Null)
- `difficulty`: `VARCHAR(20)` (Not Null) — Enum: `easy`, `medium`, `hard`, `mnc_staff`
- `duration_minutes`: `SMALLINT` (Not Null, default `30`)
- `focus_topics`: `TEXT[]` (Not Null, default `{}`)
- `state`: `VARCHAR(25)` (Not Null, default `'CREATED'`) — Enum: `CREATED`, `READY`, `IN_PROGRESS`, `PAUSED`, `COMPLETED`, `EVALUATED`
- `started_at`: `TIMESTAMPTZ` (Null)
- `ended_at`: `TIMESTAMPTZ` (Null)
- `created_at`: `TIMESTAMPTZ` (Not Null, default `NOW()`)
- `updated_at`: `TIMESTAMPTZ` (Not Null, default `NOW()`)
- **Indexes:** `idx_interviews_user_created` (`user_id`, `created_at` DESC), `idx_interviews_state`.

#### `interview_results`
- `id`: `UUID` (Primary Key, default `gen_random_uuid()`)
- `interview_id`: `UUID` (Unique, Not Null, FK -> `interviews(id)` ON DELETE CASCADE)
- `overall_score`: `SMALLINT` (Not Null) — Range: 0 to 100
- `technical_score`: `SMALLINT` (Not Null) — Range: 0 to 100
- `communication_score`: `SMALLINT` (Not Null) — Range: 0 to 100
- `problem_solving_score`: `SMALLINT` (Not Null) — Range: 0 to 100
- `summary`: `TEXT` (Not Null)
- `strengths`: `TEXT[]` (Not Null, default `{}`)
- `weaknesses`: `TEXT[]` (Not Null, default `{}`)
- `skill_gaps`: `JSONB` (Not Null, default `[]`) — Structure: `[{"skill_id": "uuid", "topic": "Async JS", "severity": "high", "remediation_recommendation": "..."}]`
- `metrics_breakdown`: `JSONB` (Not Null, default `{}`)
- `created_at`: `TIMESTAMPTZ` (Not Null, default `NOW()`)
- **Indexes:** `idx_interview_results_interview_id` (Unique).

#### `interview_questions`
- `id`: `UUID` (Primary Key, default `gen_random_uuid()`)
- `interview_id`: `UUID` (Not Null, FK -> `interviews(id)` ON DELETE CASCADE)
- `sequence_order`: `SMALLINT` (Not Null)
- `topic`: `VARCHAR(100)` (Not Null)
- `question_text`: `TEXT` (Not Null)
- `expected_criteria`: `TEXT[]` (Not Null, default `{}`)
- `difficulty`: `VARCHAR(20)` (Not Null)
- `candidate_answer_summary`: `TEXT` (Null)
- `score`: `SMALLINT` (Null)
- `created_at`: `TIMESTAMPTZ` (Not Null, default `NOW()`)
- **Indexes:** `idx_questions_interview_seq` (`interview_id`, `sequence_order`).

---

## 4. Service 3: AI + Voice Database (`ai_voice_db`)

```
┌──────────────────────────────────────┐           ┌──────────────────────────────────────┐
│            conversations             │ 1       N │               messages               │
├──────────────────────────────────────┤───────────├──────────────────────────────────────┤
│ id: UUID (PK)                        │           │ id: UUID (PK)                        │
│ interview_id: UUID (Cross-ref)       │           │ conversation_id: UUID (FK)           │
│ session_token: VARCHAR(100) (UQ)     │           │ speaker: VARCHAR(15) ('ai'|'user')   │
│ prompt_version_id: UUID (FK)         │           │ sequence_order: INTEGER              │
│ stt_model: VARCHAR(50)               │           │ content: TEXT                        │
│ tts_voice_id: VARCHAR(50)            │           │ audio_duration_ms: INTEGER (NULL)    │
│ total_tokens_used: INTEGER           │           │ speech_metrics: JSONB (NULL)         │
│ status: VARCHAR(20)                  │           │ created_at: TIMESTAMPTZ              │
│ created_at: TIMESTAMPTZ              │           └──────────────────┬───────────────────┘
│ updated_at: TIMESTAMPTZ              │                              │ 1
└──────────────────┬───────────────────┘                              │
                   │ N                                                │ 1
                   │                               ┌──────────────────┴───────────────────┐
                   │ 1                             │         message_evaluations          │
┌──────────────────┴───────────────────┐           ├──────────────────────────────────────┤
│           prompt_versions            │           │ id: UUID (PK)                        │
├──────────────────────────────────────┤           │ message_id: UUID (FK -> messages.id) │
│ id: UUID (PK)                        │           │ technical_accuracy: SMALLINT (0-100) │
│ role_type: VARCHAR(50)               │           │ relevance: SMALLINT (0-100)          │
│ version: VARCHAR(20)                 │           │ depth: SMALLINT (0-100)              │
│ system_prompt: TEXT                  │           │ structure: SMALLINT (0-100)          │
│ parameters: JSONB                    │           │ feedback_summary: TEXT               │
│ is_active: BOOLEAN                   │           │ detected_skill_gaps: TEXT[]          │
│ created_at: TIMESTAMPTZ              │           │ created_at: TIMESTAMPTZ              │
└──────────────────────────────────────┘           └──────────────────────────────────────┘
```

### Table Definitions:

#### `conversations`
- `id`: `UUID` (Primary Key, default `gen_random_uuid()`)
- `interview_id`: `UUID` (Unique, Not Null) — Cross-service reference to `interview_db.interviews.id`
- `session_token`: `VARCHAR(100)` (Unique, Not Null)
- `prompt_version_id`: `UUID` (Not Null, FK -> `prompt_versions(id)`)
- `stt_model`: `VARCHAR(50)` (Not Null, default `'deepgram-nova-2'`)
- `tts_voice_id`: `VARCHAR(50)` (Not Null, default `'cartesia-professional-en'`)
- `total_tokens_used`: `INTEGER` (Not Null, default `0`)
- `status`: `VARCHAR(20)` (Not Null, default `'active'`) — Enum: `active`, `completed`, `aborted`
- `created_at`: `TIMESTAMPTZ` (Not Null, default `NOW()`)
- `updated_at`: `TIMESTAMPTZ` (Not Null, default `NOW()`)
- **Indexes:** `idx_conversations_interview_id` (Unique), `idx_conversations_status`.

#### `messages`
- `id`: `UUID` (Primary Key, default `gen_random_uuid()`)
- `conversation_id`: `UUID` (Not Null, FK -> `conversations(id)` ON DELETE CASCADE)
- `speaker`: `VARCHAR(15)` (Not Null) — Enum: `'ai'`, `'user'`, `'system'`
- `sequence_order`: `INTEGER` (Not Null)
- `content`: `TEXT` (Not Null) — Finalized speech-to-text or generated AI transcript
- `audio_duration_ms`: `INTEGER` (Null)
- `speech_metrics`: `JSONB` (Null) — e.g., `{"filler_word_count": 2, "speaking_rate_wpm": 140, "pause_count": 1}`
- `created_at`: `TIMESTAMPTZ` (Not Null, default `NOW()`)
- **Indexes:** `idx_messages_conversation_seq` (`conversation_id`, `sequence_order`).

#### `message_evaluations`
- `id`: `UUID` (Primary Key, default `gen_random_uuid()`)
- `message_id`: `UUID` (Unique, Not Null, FK -> `messages(id)` ON DELETE CASCADE)
- `technical_accuracy`: `SMALLINT` (Not Null)
- `relevance`: `SMALLINT` (Not Null)
- `depth`: `SMALLINT` (Not Null)
- `structure`: `SMALLINT` (Not Null)
- `feedback_summary`: `TEXT` (Not Null)
- `detected_skill_gaps`: `TEXT[]` (Not Null, default `{}`)
- `created_at`: `TIMESTAMPTZ` (Not Null, default `NOW()`)
- **Indexes:** `idx_msg_eval_message_id` (Unique).

#### `prompt_versions`
- `id`: `UUID` (Primary Key, default `gen_random_uuid()`)
- `role_type`: `VARCHAR(50)` (Not Null) — e.g., `'frontend_technical'`, `'general_hr'`, `'system_design'`
- `version`: `VARCHAR(20)` (Not Null) — e.g., `'1.2.0'`
- `system_prompt`: `TEXT` (Not Null)
- `parameters`: `JSONB` (Not Null, default `{"temperature": 0.3, "max_tokens": 350}`)
- `is_active`: `BOOLEAN` (Not Null, default `true`)
- `created_at`: `TIMESTAMPTZ` (Not Null, default `NOW()`)
- **Indexes:** `idx_prompt_versions_role_active` (`role_type`, `is_active`).

---

## 5. Service 4: Learning Database (`learning_db`)

```
┌──────────────────────────────────────┐           ┌──────────────────────────────────────┐
│                skills                │ 1       N │                topics                │
├──────────────────────────────────────┤───────────├──────────────────────────────────────┤
│ id: UUID (PK)                        │           │ id: UUID (PK)                        │
│ code: VARCHAR(50) (UQ)               │           │ skill_id: UUID (FK -> skills.id)     │
│ name: VARCHAR(100)                   │           │ title: VARCHAR(150)                  │
│ category: VARCHAR(50)                │           │ slug: VARCHAR(150) (UQ)              │
│ description: TEXT                    │           │ description: TEXT                    │
│ created_at: TIMESTAMPTZ              │           │ sequence_order: SMALLINT             │
└──────────────────────────────────────┘           │ created_at: TIMESTAMPTZ              │
                                                   └──────────────────┬───────────────────┘
                                                                      │ 1
                                                                      │
                                                                      │ N
┌──────────────────────────────────────┐           ┌──────────────────┴───────────────────┐
│               lessons                │ N       1 │               courses                │
├──────────────────────────────────────┤───────────├──────────────────────────────────────┤
│ id: UUID (PK)                        │           │ id: UUID (PK)                        │
│ course_id: UUID (FK -> courses.id)   │           │ topic_id: UUID (FK -> topics.id)     │
│ title: VARCHAR(150)                  │           │ title: VARCHAR(150)                  │
│ slug: VARCHAR(150) (UQ)              │           │ level: VARCHAR(20)                   │
│ content_markdown: TEXT               │           │ estimated_minutes: SMALLINT          │
│ code_examples: JSONB                 │           │ created_at: TIMESTAMPTZ              │
│ sequence_order: SMALLINT             │           └──────────────────────────────────────┘
│ created_at: TIMESTAMPTZ              │
└──────────────────┬───────────────────┘
                   │ 1
                   │
                   │ N
┌──────────────────┴───────────────────┐           ┌──────────────────────────────────────┐
│               quizzes                │ 1       N │            quiz_questions            │
├──────────────────────────────────────┤───────────├──────────────────────────────────────┤
│ id: UUID (PK)                        │           │ id: UUID (PK)                        │
│ lesson_id: UUID (FK -> lessons.id)   │           │ quiz_id: UUID (FK -> quizzes.id)     │
│ title: VARCHAR(150)                  │           │ question_text: TEXT                  │
│ passing_score: SMALLINT (default 80) │           │ options: JSONB                       │
│ created_at: TIMESTAMPTZ              │           │ correct_option_index: SMALLINT       │
└──────────────────────────────────────┘           │ explanation: TEXT                    │
                                                   │ created_at: TIMESTAMPTZ              │
                                                   └──────────────────────────────────────┘
```

### User Progress Tracking Tables:

#### `user_progress`
- `id`: `UUID` (Primary Key, default `gen_random_uuid()`)
- `user_id`: `UUID` (Not Null) — Cross-service reference to `identity_db.users.id`
- `entity_type`: `VARCHAR(20)` (Not Null) — Enum: `'lesson'`, `'course'`, `'quiz'`
- `entity_id`: `UUID` (Not Null)
- `status`: `VARCHAR(20)` (Not Null, default `'in_progress'`) — Enum: `'in_progress'`, `'completed'`
- `score`: `SMALLINT` (Null) — For quizzes (0–100)
- `completed_at`: `TIMESTAMPTZ` (Null)
- `created_at`: `TIMESTAMPTZ` (Not Null, default `NOW()`)
- `updated_at`: `TIMESTAMPTZ` (Not Null, default `NOW()`)
- **Indexes:** `idx_user_progress_unique` (`user_id`, `entity_type`, `entity_id`) (Unique).

#### `user_skill_mastery`
- `id`: `UUID` (Primary Key, default `gen_random_uuid()`)
- `user_id`: `UUID` (Not Null)
- `skill_id`: `UUID` (Not Null, FK -> `skills(id)`)
- `mastery_score`: `SMALLINT` (Not Null, default `50`) — Range 0–100
- `last_evaluated_at`: `TIMESTAMPTZ` (Not Null, default `NOW()`)
- **Indexes:** `idx_user_skill_mastery_unique` (`user_id`, `skill_id`) (Unique).
