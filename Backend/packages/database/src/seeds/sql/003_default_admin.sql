-- =============================================================================
-- Seed: 003_default_admin.sql
-- Database: identity_db
-- Description: Default super admin account and demo candidate profile
-- =============================================================================

-- 1. Default Super Admin User (password: AdminSecure2026!)
INSERT INTO users (id, email, password_hash, role, status, email_verified) VALUES
(
  'u0000001-0000-0000-0000-000000000001',
  'admin@interviewai.com',
  '$2a$10$rN2eN9H5VwO7Xz.mF2P7ce4l/i2q1aR9O3X0fB9A7.C6b8D9e0F1.',
  'admin',
  'active',
  true
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO profiles (id, user_id, full_name, target_role, experience_level, primary_skills, target_company_tier, preferences) VALUES
(
  'pr000001-0000-0000-0000-000000000001',
  'u0000001-0000-0000-0000-000000000001',
  'System Administrator',
  'Platform Engineer',
  'senior_5_plus',
  ARRAY['System Design', 'PostgreSQL', 'TypeScript', 'Docker'],
  'enterprise',
  '{"audio_input": "default", "theme": "light"}'::jsonb
)
ON CONFLICT (user_id) DO NOTHING;

-- 2. Demo Candidate User (password: Candidate2026!)
INSERT INTO users (id, email, password_hash, role, status, email_verified) VALUES
(
  'u0000001-0000-0000-0000-000000000002',
  'demo.candidate@interviewai.com',
  '$2a$10$rN2eN9H5VwO7Xz.mF2P7ce4l/i2q1aR9O3X0fB9A7.C6b8D9e0F1.',
  'candidate',
  'active',
  true
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO profiles (id, user_id, full_name, target_role, experience_level, primary_skills, target_company_tier, preferences) VALUES
(
  'pr000001-0000-0000-0000-000000000002',
  'u0000001-0000-0000-0000-000000000002',
  'Alex Johnson',
  'Senior Frontend Engineer',
  'mid_3_5',
  ARRAY['React', 'TypeScript', 'Next.js', 'WebSockets'],
  'tier_1',
  '{"audio_input": "default", "theme": "light"}'::jsonb
)
ON CONFLICT (user_id) DO NOTHING;
