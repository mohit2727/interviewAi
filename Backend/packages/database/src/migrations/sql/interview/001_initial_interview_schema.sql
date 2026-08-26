-- =============================================================================
-- Migration: 001_initial_interview_schema.sql
-- Database: interview_db
-- Description: Creates interviews, interview_questions, and interview_results tables
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Interviews Table
CREATE TABLE IF NOT EXISTS interviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL, -- Cross-service reference to identity_db.users.id
  title VARCHAR(150) NOT NULL,
  interview_type VARCHAR(30) NOT NULL CHECK (interview_type IN ('technical', 'hr', 'behavioral', 'mixed')),
  target_role VARCHAR(100) NOT NULL,
  experience_level VARCHAR(30) NOT NULL CHECK (experience_level IN ('student_fresher', 'junior_1_3', 'mid_3_5', 'senior_5_plus')),
  difficulty VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard', 'mnc_staff')),
  duration_minutes SMALLINT NOT NULL DEFAULT 30,
  focus_topics TEXT[] NOT NULL DEFAULT '{}',
  state VARCHAR(25) NOT NULL DEFAULT 'CREATED' CHECK (state IN ('CREATED', 'READY', 'IN_PROGRESS', 'PAUSED', 'COMPLETED', 'EVALUATED')),
  started_at TIMESTAMPTZ NULL,
  ended_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_interviews_user_created ON interviews(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_interviews_state ON interviews(state);

-- 2. Interview Questions Table
CREATE TABLE IF NOT EXISTS interview_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id UUID NOT NULL REFERENCES interviews(id) ON DELETE CASCADE,
  sequence_order SMALLINT NOT NULL,
  topic VARCHAR(100) NOT NULL,
  question_text TEXT NOT NULL,
  expected_criteria TEXT[] NOT NULL DEFAULT '{}',
  difficulty VARCHAR(20) NOT NULL DEFAULT 'medium',
  candidate_answer_summary TEXT NULL,
  score SMALLINT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_questions_interview_seq ON interview_questions(interview_id, sequence_order);

-- 3. Interview Results & Scorecards Table
CREATE TABLE IF NOT EXISTS interview_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id UUID NOT NULL UNIQUE REFERENCES interviews(id) ON DELETE CASCADE,
  overall_score SMALLINT NOT NULL CHECK (overall_score >= 0 AND overall_score <= 100),
  technical_score SMALLINT NOT NULL CHECK (technical_score >= 0 AND technical_score <= 100),
  communication_score SMALLINT NOT NULL CHECK (communication_score >= 0 AND communication_score <= 100),
  problem_solving_score SMALLINT NOT NULL CHECK (problem_solving_score >= 0 AND problem_solving_score <= 100),
  summary TEXT NOT NULL,
  strengths TEXT[] NOT NULL DEFAULT '{}',
  weaknesses TEXT[] NOT NULL DEFAULT '{}',
  skill_gaps JSONB NOT NULL DEFAULT '[]'::jsonb,
  metrics_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_interview_results_interview_id ON interview_results(interview_id);
