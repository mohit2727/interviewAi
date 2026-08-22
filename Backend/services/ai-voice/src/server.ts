import http from 'http';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { WebSocketServer, WebSocket } from 'ws';
import { logger, successResponse, errorResponse, AppError } from '@interview-ai/utils';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4003;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Health Check Endpoints
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json(
    successResponse({
      service: 'ai-voice-service',
      status: 'healthy',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    })
  );
});

// Create HTTP Server for both REST and WebSockets
const server = http.createServer(app);

// Initialize WebSocket Server for Real-Time Duplex Voice Sessions
const wss = new WebSocketServer({ server, path: '/ws/voice' });

wss.on('connection', (ws: WebSocket, req) => {
  const url = req.url || '';
  logger.info('WebSocket client connected to AI+Voice service', { url });

  // Send initial connected event
  ws.send(
    JSON.stringify({
      event: 'AI_STATE_CHANGE',
      state: 'LISTENING',
      message: 'AI+Voice Service WebSocket handshake established',
    })
  );

  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString());
      logger.info('Received WebSocket message', { event: message.event });

      // Handle sample turn-taking events (Phase 7 full implementation)
      if (message.event === 'AUDIO_CHUNK') {
        // Echo mock interim transcript for skeleton testing
        ws.send(
          JSON.stringify({
            event: 'TRANSCRIPT_INTERIM',
            speaker: 'user',
            text: 'Processing incoming audio stream...',
          })
        );
      }
    } catch {
      logger.warn('Received raw binary audio packet or non-JSON frame');
    }
  });

  ws.on('close', () => {
    logger.info('WebSocket client disconnected from AI+Voice service');
  });
});

// Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  logger.error('Unhandled error in AI+Voice Service', err);
  if (err instanceof AppError) {
    res.status(err.statusCode).json(errorResponse(err.message, err.code, err.details));
    return;
  }
  res.status(500).json(errorResponse('Internal Server Error', 'INTERNAL_SERVER_ERROR'));
});

// Start Server
if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, () => {
    logger.info(`🚀 AI+Voice Service (HTTP & WS) running on port ${PORT}`);
  });
}

export default server;
