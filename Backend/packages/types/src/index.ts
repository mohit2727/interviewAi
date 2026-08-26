// =============================================================================
// @interview-ai/types — Shared Domain Types & Contracts
// =============================================================================

// -----------------------------------------------------------------------------
// 1. Identity & User Types
// -----------------------------------------------------------------------------
export type UserRole = 'candidate' | 'admin' | 'system';
export type UserStatus = 'active' | 'suspended' | 'pending_verification';

export type ExperienceLevel =
  | 'student_fresher'
  | 'junior_1_3'
  | 'mid_3_5'
  | 'senior_5_plus';

export type CompanyTier = 'startup' | 'tier_1' | 'mnc_service' | 'enterprise';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  email_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
  full_name: string;
  target_role: string;
  experience_level: ExperienceLevel;
  primary_skills: string[];
  target_company_tier: CompanyTier;
  career_goal?: string;
  preferences: {
    audio_input?: string;
    theme?: 'light';
  };
  updated_at: string;
}

export interface AuthTokens {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
}

export interface JWTPayload {
  sub: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

// -----------------------------------------------------------------------------
// 2. Interview Domain Types
// -----------------------------------------------------------------------------
export type InterviewType = 'technical' | 'hr' | 'behavioral' | 'mixed';
export type InterviewDifficulty = 'easy' | 'medium' | 'hard' | 'mnc_staff';
export type InterviewState =
  | 'CREATED'
  | 'READY'
  | 'IN_PROGRESS'
  | 'PAUSED'
  | 'COMPLETED'
  | 'EVALUATED';

export interface Interview {
  id: string;
  user_id: string;
  title: string;
  interview_type: InterviewType;
  target_role: string;
  experience_level: ExperienceLevel;
  difficulty: InterviewDifficulty;
  duration_minutes: number;
  focus_topics: string[];
  state: InterviewState;
  started_at?: string;
  ended_at?: string;
  created_at: string;
  updated_at: string;
}

export interface InterviewQuestion {
  id: string;
  interview_id: string;
  sequence_order: number;
  topic: string;
  question_text: string;
  expected_criteria: string[];
  difficulty: string;
  candidate_answer_summary?: string;
  score?: number;
  created_at: string;
}

export interface SkillGapItem {
  skill_code: string;
  skill_name: string;
  severity: 'low' | 'medium' | 'high';
  identified_in_question?: string;
  recommended_topic_slug?: string;
  recommended_course_slug?: string;
}

export interface InterviewResult {
  id: string;
  interview_id: string;
  overall_score: number;
  technical_score: number;
  communication_score: number;
  problem_solving_score: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  skill_gaps: SkillGapItem[];
  metrics_breakdown: {
    filler_word_rate_per_min?: number;
    speaking_pace_wpm?: number;
    answer_structure_score?: number;
    relevance_score?: number;
  };
  created_at: string;
}

// -----------------------------------------------------------------------------
// 3. AI & Voice Streaming Types
// -----------------------------------------------------------------------------
export type AISpeaker = 'ai' | 'user' | 'system';
export type AIPresenceState = 'LISTENING' | 'THINKING' | 'SPEAKING';

export interface ConversationMessage {
  id: string;
  conversation_id: string;
  speaker: AISpeaker;
  sequence_order: number;
  content: string;
  audio_duration_ms?: number;
  speech_metrics?: {
    filler_word_count?: number;
    speaking_rate_wpm?: number;
    pause_count?: number;
  };
  created_at: string;
}

export interface MessageEvaluation {
  id: string;
  message_id: string;
  technical_accuracy: number;
  relevance: number;
  depth: number;
  structure: number;
  feedback_summary: string;
  detected_skill_gaps: string[];
  created_at: string;
}

// WebSocket Event Payloads
export type WebSocketClientEvent =
  | { event: 'AUDIO_CHUNK'; sequence: number; payload: string }
  | { event: 'INTERRUPT_TRIGGERED'; timestamp: number }
  | { event: 'END_INTERVIEW' };

export type WebSocketServerEvent =
  | { event: 'AI_STATE_CHANGE'; state: AIPresenceState }
  | { event: 'TRANSCRIPT_INTERIM'; speaker: AISpeaker; text: string }
  | { event: 'TRANSCRIPT_FINAL'; speaker: AISpeaker; text: string }
  | { event: 'AI_AUDIO_CHUNK'; chunk_index: number; payload: string }
  | { event: 'SESSION_ERROR'; message: string; code?: string }
  | { event: 'SESSION_COMPLETED'; interview_id: string };

// -----------------------------------------------------------------------------
// 4. Learning & Remediation Types
// -----------------------------------------------------------------------------
export interface Skill {
  id: string;
  code: string;
  name: string;
  category: string;
  description: string;
  created_at: string;
}

export interface Topic {
  id: string;
  skill_id: string;
  title: string;
  slug: string;
  description: string;
  sequence_order: number;
  created_at: string;
}

export interface Course {
  id: string;
  topic_id: string;
  title: string;
  slug: string;
  level: string;
  estimated_minutes: number;
  created_at: string;
}

export interface Lesson {
  id: string;
  course_id: string;
  title: string;
  slug: string;
  content_markdown: string;
  code_examples?: Array<{ language: string; code: string; title: string }>;
  sequence_order: number;
  created_at: string;
}

export interface QuizQuestion {
  id: string;
  quiz_id: string;
  question_text: string;
  options: string[];
  correct_option_index: number;
  explanation: string;
  created_at: string;
}

export interface Quiz {
  id: string;
  lesson_id: string;
  title: string;
  passing_score: number;
  questions?: QuizQuestion[];
  created_at: string;
}

export interface UserProgress {
  id: string;
  user_id: string;
  entity_type: 'lesson' | 'course' | 'quiz';
  entity_id: string;
  status: 'in_progress' | 'completed';
  score?: number;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface UserSkillMastery {
  id: string;
  user_id: string;
  skill_id: string;
  mastery_score: number;
  last_evaluated_at: string;
}

// -----------------------------------------------------------------------------
// 5. Common API Response Standard
// -----------------------------------------------------------------------------
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  timestamp: string;
}

// -----------------------------------------------------------------------------
// 6. Redis, Caching & Rate Limiting Types
// -----------------------------------------------------------------------------
export interface RateLimitResult {
  allowed: boolean;
  current: number;
  limit: number;
  remaining: number;
  resetTime: number; // Unix timestamp in seconds
  retryAfterSeconds: number;
}

export interface RateLimitConfig {
  limit: number;
  windowSeconds: number;
  prefix?: string;
}

export interface CacheOptions {
  ttlSeconds?: number;
  lockTimeoutSeconds?: number;
  staleWhileRevalidate?: boolean;
}

export interface DistributedLock {
  key: string;
  token: string;
  acquired: boolean;
  release: () => Promise<boolean>;
}

// -----------------------------------------------------------------------------
// 7. Database & Migration Types
// -----------------------------------------------------------------------------
export interface MigrationRecord {
  id: string;
  name: string;
  applied_at: string;
}

export type DatabaseName = 'identity_db' | 'interview_db' | 'ai_voice_db' | 'learning_db';
