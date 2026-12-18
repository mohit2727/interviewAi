import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { createProxyMiddleware, fixRequestBody } from 'http-proxy-middleware';
import { logger, successResponse, errorResponse, AppError } from '@interview-ai/utils';
import { createRateLimiterMiddleware, checkRedisHealth } from '@interview-ai/redis';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Service Target URLs (Defaults for local development)
const IDENTITY_SERVICE_URL = process.env.IDENTITY_SERVICE_URL || 'http://localhost:4001';
const INTERVIEW_SERVICE_URL = process.env.INTERVIEW_SERVICE_URL || 'http://localhost:4002';
const AI_VOICE_SERVICE_URL = process.env.AI_VOICE_SERVICE_URL || 'http://localhost:4003';
const LEARNING_SERVICE_URL = process.env.LEARNING_SERVICE_URL || 'http://localhost:4004';

// Only these websites may call the gateway from a browser (comma separated list)
const ALLOWED_ORIGINS = (process.env.CORS_ALLOWED_ORIGINS || 'http://localhost:3000,http://localhost:3001')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

// Middleware: Security Headers & CORS
app.use(
  helmet({
    contentSecurityPolicy: false, // Permit WebSocket upgrades and API responses
  })
);
app.use(
  cors({
    origin: ALLOWED_ORIGINS,
    credentials: true,
  })
);

// Middleware: Request Correlation ID Injection
app.use((req: Request, res: Response, next: NextFunction) => {
  const correlationId = (req.headers['x-request-id'] as string) || (req.headers['x-correlation-id'] as string) || Math.random().toString(36).substring(2) + Date.now().toString(36);
  req.headers['x-request-id'] = correlationId;
  res.setHeader('X-Request-Id', correlationId);
  next();
});

// Middleware: Tier 1 Global Edge Rate Limiting (120 req/min per IP)
app.use(
  createRateLimiterMiddleware({
    limit: parseInt(process.env.RATE_LIMIT_EDGE_LIMIT || '120', 10),
    windowSeconds: parseInt(process.env.RATE_LIMIT_EDGE_WINDOW_SECONDS || '60', 10),
    prefix: 'edge',
    keyGenerator: (req: Request) => req.ip || (req.headers['x-forwarded-for'] as string) || 'global-edge',
    errorMessage: 'Edge rate limit exceeded. Please throttle your requests.',
  })
);

// Middleware: Tier 2 Sensitive Auth Rate Limiter (5 attempts / 15 mins)
const authLimiter = createRateLimiterMiddleware({
  limit: parseInt(process.env.RATE_LIMIT_AUTH_LIMIT || '5', 10),
  windowSeconds: parseInt(process.env.RATE_LIMIT_AUTH_WINDOW_SECONDS || '900', 10),
  prefix: 'auth',
  keyGenerator: (req: Request) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : 'email';
    return `${req.ip || 'ip'}_${email}`;
  },
  errorMessage: 'Too many authentication attempts. For security, please wait 15 minutes before trying again.',
});

// Gateway Health Check (Services + Redis Health)
app.get('/health', async (_req: Request, res: Response) => {
  const redisHealthy = await checkRedisHealth();
  res.status(200).json(
    successResponse({
      gateway: 'interview-ai-api-gateway',
      status: 'operational',
      redis: redisHealthy ? 'connected' : 'degraded',
      routes: {
        identity: IDENTITY_SERVICE_URL,
        interview: INTERVIEW_SERVICE_URL,
        ai_voice: AI_VOICE_SERVICE_URL,
        learning: LEARNING_SERVICE_URL,
      },
      timestamp: new Date().toISOString(),
    })
  );
});

// Login/register: read the body first so the limiter can see the email, then the proxy re-sends it.
app.use(['/api/v1/auth/login', '/api/v1/auth/register'], express.json({ limit: '10kb' }), authLimiter);

// Proxies are mounted at the root and pick their paths with pathFilter, so the full
// original path (for example /api/v1/interviews) reaches the service unchanged.

// 1. Identity Service
app.use(
  createProxyMiddleware({
    target: IDENTITY_SERVICE_URL,
    pathFilter: ['/api/v1/auth', '/api/v1/users', '/api/v1/profiles'],
    changeOrigin: true,
    on: { proxyReq: fixRequestBody },
    logger: console,
  })
);

// 2. Interview Service
app.use(
  createProxyMiddleware({
    target: INTERVIEW_SERVICE_URL,
    pathFilter: ['/api/v1/interviews', '/api/v1/questions'],
    changeOrigin: true,
    logger: console,
  })
);

// 3. AI + Voice Service REST & WebSocket Proxy
app.use(
  createProxyMiddleware({
    target: AI_VOICE_SERVICE_URL,
    pathFilter: ['/api/v1/ai-voice', '/api/v1/prompts'],
    changeOrigin: true,
    logger: console,
  })
);

const voiceSocketProxy = createProxyMiddleware({
  target: AI_VOICE_SERVICE_URL,
  pathFilter: '/ws/voice',
  ws: true,
  changeOrigin: true,
  logger: console,
});
app.use(voiceSocketProxy);

// 4. Learning Service
app.use(
  createProxyMiddleware({
    target: LEARNING_SERVICE_URL,
    pathFilter: ['/api/v1/learning', '/api/v1/skills', '/api/v1/quizzes'],
    changeOrigin: true,
    logger: console,
  })
);

// Fallback Route
app.use((_req: Request, res: Response) => {
  res.status(404).json(errorResponse('API Gateway endpoint not found', 'ROUTE_NOT_FOUND'));
});

// Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  logger.error('Unhandled error in API Gateway', err);
  if (err instanceof AppError) {
    res.status(err.statusCode).json(errorResponse(err.message, err.code, err.details));
    return;
  }
  res.status(500).json(errorResponse('API Gateway Proxy Error', 'GATEWAY_ERROR'));
});

// Start Gateway Server
if (process.env.NODE_ENV !== 'test') {
  const server = app.listen(PORT, () => {
    logger.info(`🌐 API Gateway active on http://localhost:${PORT}`);
  });
  if (voiceSocketProxy.upgrade) {
    server.on('upgrade', voiceSocketProxy.upgrade);
  }
}

export default app;
