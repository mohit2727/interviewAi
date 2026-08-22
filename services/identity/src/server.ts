import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { logger, successResponse, errorResponse, AppError } from '@interview-ai/utils';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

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

// Mock Auth Routes Skeleton (to be fully implemented in Phase 5)
app.post('/api/v1/auth/register', (req: Request, res: Response) => {
  logger.info('Register route invoked', { body: req.body });
  res.status(201).json(
    successResponse({
      message: 'Identity Service is ready for Phase 5 registration implementation',
      received: req.body,
    })
  );
});

app.post('/api/v1/auth/login', (req: Request, res: Response) => {
  logger.info('Login route invoked');
  res.status(200).json(
    successResponse({
      message: 'Identity Service is ready for Phase 5 login implementation',
    })
  );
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
