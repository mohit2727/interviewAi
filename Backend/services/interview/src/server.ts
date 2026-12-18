import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { logger, successResponse, errorResponse, AppError } from '@interview-ai/utils';
import { create, getForUser, listForUser, save, StoredInterview } from './store';
import { questionFor, TOTAL_QUESTIONS } from './questions';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4002;
const IDENTITY_SERVICE_URL = process.env.IDENTITY_SERVICE_URL || 'http://localhost:4001';

const TYPES = ['technical', 'hr', 'behavioral', 'mixed'];
const LEVELS = ['student_fresher', 'junior_1_3', 'mid_3_5', 'senior_5_plus'];
const DIFFICULTIES = ['easy', 'medium', 'hard', 'mnc_staff'];

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '50kb' }));

// Health Check Endpoints
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json(
    successResponse({
      service: 'interview-service',
      status: 'healthy',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    })
  );
});

// Ask the sign-in service who the person is, so both services never need to share a secret.
async function requireUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const r = await fetch(`${IDENTITY_SERVICE_URL}/api/v1/users/me`, {
      headers: { authorization: req.headers.authorization || '' },
    });
    if (!r.ok) {
      res.status(401).json(errorResponse('Please sign in', 'UNAUTHORIZED'));
      return;
    }
    const body = (await r.json()) as { data?: { user?: { id: string } } };
    const user = body.data?.user;
    if (!user) {
      res.status(401).json(errorResponse('Please sign in', 'UNAUTHORIZED'));
      return;
    }
    res.locals.user = user;
    next();
  } catch (err) {
    logger.error('Could not reach the sign-in service', err);
    res.status(503).json(errorResponse('Sign-in service is not reachable', 'IDENTITY_UNAVAILABLE'));
  }
}

function view(i: StoredInterview) {
  const answered = i.turns.filter((t) => t.answer !== undefined).length;
  return {
    interview_id: i.id,
    title: i.title,
    interview_type: i.interview_type,
    target_role: i.target_role,
    difficulty: i.difficulty,
    duration_minutes: i.duration_minutes,
    focus_topics: i.focus_topics,
    state: i.state,
    turns: i.turns,
    answered,
    total_questions: TOTAL_QUESTIONS,
    created_at: i.created_at,
  };
}

app.post('/api/v1/interviews', requireUser, (req: Request, res: Response) => {
  const b = req.body || {};
  const problems: string[] = [];
  const title = typeof b.title === 'string' ? b.title.trim() : '';
  const target_role = typeof b.target_role === 'string' ? b.target_role.trim() : '';
  if (title.length < 3 || title.length > 150) problems.push('Title must be 3 to 150 characters');
  if (target_role.length < 2 || target_role.length > 100) problems.push('Role must be 2 to 100 characters');
  if (!TYPES.includes(b.interview_type)) problems.push('Choose an interview type');
  if (!LEVELS.includes(b.experience_level)) problems.push('Choose an experience level');
  if (!DIFFICULTIES.includes(b.difficulty)) problems.push('Choose a difficulty');
  const duration = [15, 30, 45].includes(b.duration_minutes) ? b.duration_minutes : 30;
  const topics: string[] = Array.isArray(b.focus_topics)
    ? b.focus_topics.filter((t: unknown) => typeof t === 'string' && t.trim()).map((t: string) => t.trim()).slice(0, 5)
    : [];
  if (problems.length) {
    res.status(400).json(errorResponse('Please check your details', 'VALIDATION_ERROR', problems));
    return;
  }
  const first = questionFor(b.interview_type, topics, target_role, 0);
  const item = create({
    user_id: res.locals.user.id,
    title,
    interview_type: b.interview_type,
    target_role,
    experience_level: b.experience_level,
    difficulty: b.difficulty,
    duration_minutes: duration,
    focus_topics: topics,
    state: 'IN_PROGRESS',
    turns: [first],
  });
  res.status(201).json(successResponse(view(item)));
});

app.get('/api/v1/interviews', requireUser, (_req: Request, res: Response) => {
  const items = listForUser(res.locals.user.id).map(view);
  res.status(200).json(successResponse({ interviews: items, total: items.length }));
});

app.get('/api/v1/interviews/:id', requireUser, (req: Request, res: Response) => {
  const item = getForUser(req.params.id, res.locals.user.id);
  if (!item) {
    res.status(404).json(errorResponse('Interview not found', 'NOT_FOUND'));
    return;
  }
  res.status(200).json(successResponse(view(item)));
});

app.post('/api/v1/interviews/:id/answer', requireUser, (req: Request, res: Response) => {
  const item = getForUser(req.params.id, res.locals.user.id);
  if (!item) {
    res.status(404).json(errorResponse('Interview not found', 'NOT_FOUND'));
    return;
  }
  if (item.state === 'COMPLETED') {
    res.status(409).json(errorResponse('This interview is already finished', 'ALREADY_COMPLETED'));
    return;
  }
  const answer = typeof req.body?.answer === 'string' ? req.body.answer.trim() : '';
  if (!answer || answer.length > 4000) {
    res.status(400).json(errorResponse('Please type an answer (up to 4000 characters)', 'VALIDATION_ERROR'));
    return;
  }
  const current = item.turns[item.turns.length - 1];
  current.answer = answer;
  if (item.turns.length >= TOTAL_QUESTIONS) {
    item.state = 'COMPLETED';
  } else {
    item.turns.push(questionFor(item.interview_type, item.focus_topics, item.target_role, item.turns.length));
  }
  save(item);
  res.status(200).json(successResponse(view(item)));
});

// Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  logger.error('Unhandled error in Interview Service', err);
  if (err instanceof AppError) {
    res.status(err.statusCode).json(errorResponse(err.message, err.code, err.details));
    return;
  }
  res.status(500).json(errorResponse('Internal Server Error', 'INTERNAL_SERVER_ERROR'));
});

// Start Server
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`🚀 Interview Service running on port ${PORT}`);
  });
}

export default app;
