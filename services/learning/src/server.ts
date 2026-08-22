import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { logger, successResponse, errorResponse, AppError } from '@interview-ai/utils';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4004;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Health Check Endpoints
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json(
    successResponse({
      service: 'learning-service',
      status: 'healthy',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    })
  );
});

// Mock Learning Routes Skeleton (to be fully implemented in Phase 10)
app.get('/api/v1/learning/roadmap', (_req: Request, res: Response) => {
  logger.info('Fetch learning roadmap route invoked');
  res.status(200).json(
    successResponse({
      message: 'Learning Service is ready for Phase 10 remediation implementation',
      priority_gaps: [],
      overall_mastery: 80,
    })
  );
});

// Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  logger.error('Unhandled error in Learning Service', err);
  if (err instanceof AppError) {
    res.status(err.statusCode).json(errorResponse(err.message, err.code, err.details));
    return;
  }
  res.status(500).json(errorResponse('Internal Server Error', 'INTERNAL_SERVER_ERROR'));
});

// Start Server
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`🚀 Learning Service running on port ${PORT}`);
  });
}

export default app;
