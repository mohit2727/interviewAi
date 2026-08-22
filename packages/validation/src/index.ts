// =============================================================================
// @interview-ai/validation — Zod Validation Schemas
// =============================================================================

import { z } from 'zod';

// -----------------------------------------------------------------------------
// 1. Identity & Auth Validation
// -----------------------------------------------------------------------------
export const RegisterSchema = z.object({
  email: z.string().email('Please enter a valid email address').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  full_name: z.string().min(2, 'Full name must be at least 2 characters').max(100),
});
export type RegisterInput = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email: z.string().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});
export type LoginInput = z.infer<typeof LoginSchema>;

export const OnboardingProfileSchema = z.object({
  full_name: z.string().min(2).max(100),
  target_role: z.string().min(2, 'Target role is required').max(100),
  experience_level: z.enum([
    'student_fresher',
    'junior_1_3',
    'mid_3_5',
    'senior_5_plus',
  ]),
  primary_skills: z.array(z.string()).min(1, 'Select at least one primary skill'),
  target_company_tier: z.enum(['startup', 'tier_1', 'mnc_service', 'enterprise']),
  career_goal: z.string().max(500).optional(),
  preferences: z
    .object({
      audio_input: z.string().optional(),
      theme: z.enum(['light']).default('light'),
    })
    .default({ theme: 'light' }),
});
export type OnboardingProfileInput = z.infer<typeof OnboardingProfileSchema>;

// -----------------------------------------------------------------------------
// 2. Interview Validation
// -----------------------------------------------------------------------------
export const CreateInterviewSchema = z.object({
  title: z.string().min(3).max(150),
  interview_type: z.enum(['technical', 'hr', 'behavioral', 'mixed']),
  target_role: z.string().min(2).max(100),
  experience_level: z.enum([
    'student_fresher',
    'junior_1_3',
    'mid_3_5',
    'senior_5_plus',
  ]),
  difficulty: z.enum(['easy', 'medium', 'hard', 'mnc_staff']),
  duration_minutes: z.union([z.literal(15), z.literal(30), z.literal(45)]).default(30),
  focus_topics: z.array(z.string()).min(1, 'Select at least one topic').max(5),
});
export type CreateInterviewInput = z.infer<typeof CreateInterviewSchema>;

// -----------------------------------------------------------------------------
// 3. Learning & Quiz Validation
// -----------------------------------------------------------------------------
export const SubmitQuizSchema = z.object({
  answers: z
    .array(
      z.object({
        question_id: z.string().uuid(),
        selected_option_index: z.number().int().min(0).max(4),
      })
    )
    .min(1, 'Must submit answers to at least one question'),
});
export type SubmitQuizInput = z.infer<typeof SubmitQuizSchema>;

// -----------------------------------------------------------------------------
// 4. Admin Content & AI Prompt Validation
// -----------------------------------------------------------------------------
export const UpsertPromptTemplateSchema = z.object({
  role_type: z.string().min(2).max(50),
  version: z.string().min(1).max(20),
  system_prompt: z.string().min(20, 'Prompt must be descriptive and structured'),
  parameters: z
    .object({
      temperature: z.number().min(0).max(1).default(0.3),
      max_tokens: z.number().min(50).max(2000).default(350),
    })
    .default({ temperature: 0.3, max_tokens: 350 }),
  is_active: z.boolean().default(true),
});
export type UpsertPromptTemplateInput = z.infer<typeof UpsertPromptTemplateSchema>;
