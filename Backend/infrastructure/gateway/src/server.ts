import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { logger, successResponse, errorResponse, AppError } from '@interview-ai/utils';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Service Target URLs (Defaults for local development)
const IDENTITY_SERVICE_URL = process.env.IDENTITY_SERVICE_URL || 'http://localhost:4001';
const INTERVIEW_SERVICE_URL = process.env.INTERVIEW_SERVICE_URL || 'http://localhost:4002';
const AI_VOICE_SERVICE_URL = process.env.AI_VOICE_SERVICE_URL || 'http://localhost:4003';
const LEARNING_SERVICE_URL = process.env.LEARNING_SERVICE_URL || 'http://localhost:4004';

// Middleware
app.use(
  helmet({
    contentSecurityPolicy: false, // Permit WebSocket upgrades and API responses
  })
);
app.use(
  cors({
    origin: '*',
    credentials: true,
  })
);

// Gateway Health Check
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json(
    successResponse({
      gateway: 'interview-ai-api-gateway',
      status: 'operational',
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

// 1. Identity Service Proxies
app.use(
  ['/api/v1/auth', '/api/v1/users', '/api/v1/profiles'],
  createProxyMiddleware({
    target: IDENTITY_SERVICE_URL,
    changeOrigin: true,
    logger: console,
  })
);

// 2. Interview Service Proxies
app.use(
  ['/api/v1/interviews', '/api/v1/questions'],
  createProxyMiddleware({
    target: INTERVIEW_SERVICE_URL,
    changeOrigin: true,
    logger: console,
  })
);

// 3. AI + Voice Service REST & WebSocket Proxy
app.use(
  ['/api/v1/ai-voice', '/api/v1/prompts'],
  createProxyMiddleware({
    target: AI_VOICE_SERVICE_URL,
    changeOrigin: true,
    logger: console,
  })
);

app.use(
  '/ws/voice',
  createProxyMiddleware({
    target: AI_VOICE_SERVICE_URL,
    ws: true,
    changeOrigin: true,
    logger: console,
  })
);

// 4. Learning Service Proxies
app.use(
  ['/api/v1/learning', '/api/v1/skills', '/api/v1/quizzes'],
  createProxyMiddleware({
    target: LEARNING_SERVICE_URL,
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
  app.listen(PORT, () => {
    logger.info(`🌐 API Gateway active on http://localhost:${PORT}`);
  });
}

export default app;
