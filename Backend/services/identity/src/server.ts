import { randomBytes } from 'crypto';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { logger, successResponse, errorResponse, AppError } from '@interview-ai/utils';
import { RegisterSchema, LoginSchema } from '@interview-ai/validation';
import { findByEmail, findById, createUser, publicUser } from './store';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4001;
const TOKEN_SECONDS = 900;

// Signing secret: use JWT_SECRET when set; otherwise invent one for this run (logins reset on restart).
let JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  JWT_SECRET = randomBytes(32).toString('hex');
  logger.warn('JWT_SECRET is not set: using a temporary secret, sign-ins end when the service restarts');
}
const SECRET: string = JWT_SECRET;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10kb' }));

function issueToken(user: { id: string; email: string; role: string }): string {
  return jwt.sign({ sub: user.id, email: user.email, role: user.role }, SECRET, { expiresIn: TOKEN_SECONDS });
}

// Health Check Endpoints
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json(
    successResponse({
      service: 'identity-service',
      status: 'healthy',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    })
  );
});

// Request bodies (which hold passwords) are never logged or sent back.
app.post('/api/v1/auth/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = RegisterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(errorResponse('Please check your details', 'VALIDATION_ERROR', parsed.error.issues.map((i) => i.message)));
      return;
    }
    const { email, password, full_name } = parsed.data;
    if (findByEmail(email)) {
      res.status(409).json(errorResponse('An account with this email already exists', 'EMAIL_TAKEN'));
      return;
    }
    const password_hash = await bcrypt.hash(password, 10);
    const user = createUser({ email, full_name, password_hash });
    logger.info('User registered', { user_id: user.id });
    res.status(201).json(
      successResponse({ user: publicUser(user), access_token: issueToken(user), expires_in: TOKEN_SECONDS })
    );
  } catch (err) {
    next(err);
  }
});

app.post('/api/v1/auth/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(errorResponse('Please enter your email and password', 'VALIDATION_ERROR'));
      return;
    }
    const user = findByEmail(parsed.data.email);
    const ok = user ? await bcrypt.compare(parsed.data.password, user.password_hash) : false;
    if (!user || !ok || user.status !== 'active') {
      res.status(401).json(errorResponse('Email or password is wrong', 'INVALID_CREDENTIALS'));
      return;
    }
    res.status(200).json(
      successResponse({ user: publicUser(user), access_token: issueToken(user), expires_in: TOKEN_SECONDS })
    );
  } catch (err) {
    next(err);
  }
});

app.get('/api/v1/users/me', (req: Request, res: Response) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  try {
    const payload = jwt.verify(token, SECRET) as { sub: string };
    const user = findById(payload.sub);
    if (!user) throw new Error('no user');
    res.status(200).json(successResponse({ user: publicUser(user) }));
  } catch {
    res.status(401).json(errorResponse('Please sign in', 'UNAUTHORIZED'));
  }
});

// Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  logger.error('Unhandled error in Identity Service', err);
  if (err instanceof AppError) {
    res.status(err.statusCode).json(errorResponse(err.message, err.code, err.details));
    return;
  }
  res.status(500).json(errorResponse('Internal Server Error', 'INTERNAL_SERVER_ERROR'));
});

// Start Server
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`🚀 Identity Service running on port ${PORT}`);
  });
}

export default app;
