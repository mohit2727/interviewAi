import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { logger, successResponse, errorResponse, AppError } from '@interview-ai/utils';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4002;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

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

// Mock Interview Routes Skeleton (to be fully implemented in Phase 6)
app.post('/api/v1/interviews', (req: Request, res: Response) => {
  logger.info('Create interview route invoked', { body: req.body });
  res.status(201).json(
    successResponse({
      message: 'Interview Service is ready for Phase 6 lifecycle implementation',
      interview_id: 'int_mock_123',
      state: 'CREATED',
    })
  );
});

app.get('/api/v1/interviews', (_req: Request, res: Response) => {
  res.status(200).json(
    successResponse({
      interviews: [],
      total: 0,
    })
  );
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
