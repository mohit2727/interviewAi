-- =============================================================================
-- Migration: 001_initial_ai_voice_schema.sql
-- Database: ai_voice_db
-- Description: Creates prompt_versions, conversations, messages, and message_evaluations
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Prompt Versions Table
CREATE TABLE IF NOT EXISTS prompt_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_type VARCHAR(50) NOT NULL,
  version VARCHAR(20) NOT NULL,
  system_prompt TEXT NOT NULL,
  parameters JSONB NOT NULL DEFAULT '{"temperature": 0.3, "max_tokens": 350}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_prompt_versions_role_active ON prompt_versions(role_type, is_active);

-- 2. Conversations Table
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id UUID NOT NULL UNIQUE, -- Cross-service reference to interview_db.interviews.id
  session_token VARCHAR(100) NOT NULL UNIQUE,
  prompt_version_id UUID NOT NULL REFERENCES prompt_versions(id),
  stt_model VARCHAR(50) NOT NULL DEFAULT 'deepgram-nova-2',
  tts_voice_id VARCHAR(50) NOT NULL DEFAULT 'cartesia-professional-en',
  total_tokens_used INTEGER NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'aborted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conversations_interview_id ON conversations(interview_id);
CREATE INDEX IF NOT EXISTS idx_conversations_status ON conversations(status);

-- 3. Messages Table (Synchronized Transcript Turns)
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  speaker VARCHAR(15) NOT NULL CHECK (speaker IN ('ai', 'user', 'system')),
  sequence_order INTEGER NOT NULL,
  content TEXT NOT NULL,
  audio_duration_ms INTEGER NULL,
  speech_metrics JSONB NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_seq ON messages(conversation_id, sequence_order);

-- 4. Message Turn Evaluations Table
CREATE TABLE IF NOT EXISTS message_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL UNIQUE REFERENCES messages(id) ON DELETE CASCADE,
  technical_accuracy SMALLINT NOT NULL CHECK (technical_accuracy >= 0 AND technical_accuracy <= 100),
  relevance SMALLINT NOT NULL CHECK (relevance >= 0 AND relevance <= 100),
  depth SMALLINT NOT NULL CHECK (depth >= 0 AND depth <= 100),
  structure SMALLINT NOT NULL CHECK (structure >= 0 AND structure <= 100),
  feedback_summary TEXT NOT NULL,
  detected_skill_gaps TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_msg_eval_message_id ON message_evaluations(message_id);
