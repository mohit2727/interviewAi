import type { Request, Response, NextFunction, RequestHandler } from 'express';
import type { RateLimitResult, RateLimitConfig } from '@interview-ai/types';
import { errorResponse, logger } from '@interview-ai/utils';
import { getRedisClient } from './client';

// Atomic Sliding Window Rate Limiter Lua Script
const SLIDING_WINDOW_LUA = `
local key = KEYS[1]
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local clearBefore = now - window

-- Remove timestamps outside the sliding window
redis.call('ZREMRANGEBYSCORE', key, 0, clearBefore)

local currentCount = redis.call('ZCARD', key)

if currentCount < limit then
  -- Add current timestamp as both score and member (with millisecond precision)
  redis.call('ZADD', key, now, now .. '-' .. redis.call('INCR', key .. ':seq'))
  redis.call('EXPIRE', key, math.ceil(window / 1000) + 1)
  redis.call('EXPIRE', key .. ':seq', math.ceil(window / 1000) + 1)
  
  local remaining = limit - (currentCount + 1)
  local resetTime = math.ceil((now + window) / 1000)
  return { 1, currentCount + 1, remaining, resetTime, 0 }
else
  -- Rate limit exceeded, calculate retry after from oldest item in window
  local oldest = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
  local oldestScore = tonumber(oldest[2]) or (now - window)
  local retryAfterMs = (oldestScore + window) - now
  local retryAfterSec = math.max(1, math.ceil(retryAfterMs / 1000))
  local resetTime = math.ceil((oldestScore + window) / 1000)
  return { 0, currentCount, 0, resetTime, retryAfterSec }
end
`;

/**
 * Check and record a rate limit hit using Redis Sliding Window
 */
export async function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  const { limit, windowSeconds, prefix = 'general' } = config;
  const key = `interviewai:ratelimit:${prefix}:${identifier}`;
  const nowMs = Date.now();
  const windowMs = windowSeconds * 1000;

  try {
    const redis = getRedisClient();
    // Do not let a missing or slow Redis hold requests up: give up after 300ms and fail open.
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('Redis rate limit check timed out')), 300);
    });
    const result = (await Promise.race([
      redis.eval(
        SLIDING_WINDOW_LUA,
        1,
        key,
        nowMs.toString(),
        windowMs.toString(),
        limit.toString()
      ),
      timeout,
    ]).finally(() => {
      if (timer) clearTimeout(timer);
    })) as [number, number, number, number, number];

    const [allowedNum, current, remaining, resetTime, retryAfterSeconds] = result;
    const allowed = allowedNum === 1;

    return {
      allowed,
      current,
      limit,
      remaining,
      resetTime,
      retryAfterSeconds,
    };
  } catch (error) {
    logger.error(`Rate limiter check error for key ${key}, failing open for resilience`, error);
    // Graceful degradation: fail open if Redis has a temporary network hiccup
    return {
      allowed: true,
      current: 1,
      limit,
      remaining: limit - 1,
      resetTime: Math.ceil((nowMs + windowMs) / 1000),
      retryAfterSeconds: 0,
    };
  }
}

/**
 * Express Middleware factory for Redis Sliding-Window Rate Limiting
 */
export function createRateLimiterMiddleware(options: {
  limit: number;
  windowSeconds: number;
  prefix: string;
  keyGenerator?: (req: Request) => string;
  errorMessage?: string;
}): RequestHandler {
  const {
    limit,
    windowSeconds,
    prefix,
    keyGenerator = (req: Request) =>
      (req.headers['x-user-id'] as string) ||
      (req.headers['x-forwarded-for'] as string) ||
      req.ip ||
      'unknown',
    errorMessage = 'Too many requests. Please slow down and try again later.',
  } = options;

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const identifier = keyGenerator(req);
    const result = await checkRateLimit(identifier, {
      limit,
      windowSeconds,
      prefix,
    });

    // Standard RFC 6585 RateLimit Headers
    res.setHeader('X-RateLimit-Limit', result.limit.toString());
    res.setHeader('X-RateLimit-Remaining', result.remaining.toString());
    res.setHeader('X-RateLimit-Reset', result.resetTime.toString());

    if (!result.allowed) {
      res.setHeader('Retry-After', result.retryAfterSeconds.toString());
      res.status(429).json(
        errorResponse(errorMessage, 'RATE_LIMIT_EXCEEDED', {
          limit: result.limit,
          remaining: 0,
          retryAfterSeconds: result.retryAfterSeconds,
          resetTime: result.resetTime,
        })
      );
      return;
    }

    next();
  };
}
