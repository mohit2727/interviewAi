import type { DistributedLock } from '@interview-ai/types';
import { logger } from '@interview-ai/utils';
import { getRedisClient } from './client';

/**
 * Acquire a distributed lock with auto-expiry
 */
export async function acquireLock(
  resource: string,
  ttlSeconds = 30
): Promise<DistributedLock> {
  const redis = getRedisClient();
  const key = `interviewai:lock:${resource}`;
  const token = Math.random().toString(36).substring(2) + Date.now().toString(36);

  try {
    const result = await redis.set(key, token, 'EX', ttlSeconds, 'NX');
    const acquired = result === 'OK';

    const release = async (): Promise<boolean> => {
      try {
        const releaseScript = `
          if redis.call("get", KEYS[1]) == ARGV[1] then
            return redis.call("del", KEYS[1])
          else
            return 0
          end
        `;
        const res = await redis.eval(releaseScript, 1, key, token);
        return res === 1;
      } catch (err) {
        logger.error(`Error releasing distributed lock for key: ${key}`, err);
        return false;
      }
    };

    return {
      key,
      token,
      acquired,
      release,
    };
  } catch (error) {
    logger.error(`Error acquiring distributed lock for resource: ${resource}`, error);
    return {
      key,
      token,
      acquired: false,
      release: async () => false,
    };
  }
}

/**
 * Enforce single active voice call per user
 */
export async function tryAcquireVoiceSession(
  userId: string,
  interviewId: string,
  maxDurationMinutes = 35
): Promise<{ allowed: boolean; activeInterviewId?: string }> {
  const redis = getRedisClient();
  const key = `interviewai:voice:active_user:${userId}`;
  const ttlSeconds = maxDurationMinutes * 60;

  try {
    const res = await redis.set(key, interviewId, 'EX', ttlSeconds, 'NX');
    if (res === 'OK') {
      return { allowed: true };
    }

    const currentActive = await redis.get(key);
    if (currentActive === interviewId) {
      // Re-connecting to the same ongoing session is allowed
      await redis.expire(key, ttlSeconds);
      return { allowed: true };
    }

    return { allowed: false, activeInterviewId: currentActive || undefined };
  } catch (error) {
    logger.error(`Error checking voice session concurrency for user: ${userId}`, error);
    return { allowed: true };
  }
}

/**
 * Release active voice call lock
 */
export async function releaseVoiceSession(userId: string): Promise<void> {
  const redis = getRedisClient();
  const key = `interviewai:voice:active_user:${userId}`;
  try {
    await redis.del(key);
  } catch (error) {
    logger.error(`Error releasing voice session for user: ${userId}`, error);
  }
}
