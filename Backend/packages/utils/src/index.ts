import type { ApiResponse } from '@interview-ai/types';
import type { Request, Response, NextFunction, RequestHandler } from 'express';

// -----------------------------------------------------------------------------
// 1. Standard Application Error Class
// -----------------------------------------------------------------------------
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode = 500,
    code = 'INTERNAL_ERROR',
    details?: unknown
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// -----------------------------------------------------------------------------
// 2. Standardized API Response Builders
// -----------------------------------------------------------------------------
export function successResponse<T>(data: T): ApiResponse<T> {
  return {
    success: true,
    data,
    timestamp: new Date().toISOString(),
  };
}

export function errorResponse(
  message: string,
  code = 'INTERNAL_ERROR',
  details?: unknown
): ApiResponse<never> {
  return {
    success: false,
    error: {
      code,
      message,
      details,
    },
    timestamp: new Date().toISOString(),
  };
}

// -----------------------------------------------------------------------------
// 3. Structured Logger
// -----------------------------------------------------------------------------
export const logger = {
  info: (msg: string, meta?: Record<string, unknown>) => {
    console.log(
      JSON.stringify({
        level: 'info',
        timestamp: new Date().toISOString(),
        message: msg,
        ...meta,
      })
    );
  },
  warn: (msg: string, meta?: Record<string, unknown>) => {
    console.warn(
      JSON.stringify({
        level: 'warn',
        timestamp: new Date().toISOString(),
        message: msg,
        ...meta,
      })
    );
  },
  error: (msg: string, error?: unknown, meta?: Record<string, unknown>) => {
    console.error(
      JSON.stringify({
        level: 'error',
        timestamp: new Date().toISOString(),
        message: msg,
        error: error instanceof Error ? { message: error.message, stack: error.stack } : error,
        ...meta,
      })
    );
  },
};

// -----------------------------------------------------------------------------
// 4. Async Handler Wrapper for Express
// -----------------------------------------------------------------------------
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// -----------------------------------------------------------------------------
// 5. Safe Environment Variable Getter
// -----------------------------------------------------------------------------
export function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue;
  if (value === undefined) {
    throw new Error(`CRITICAL: Environment variable '${key}' is required but not set.`);
  }
  return value;
}
