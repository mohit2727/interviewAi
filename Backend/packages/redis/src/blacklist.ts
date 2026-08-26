import { logger } from '@interview-ai/utils';
import { getRedisClient } from './client';

/**
 * Add a JWT JTI to the revocation blacklist until its expiration
 */
export async function blacklistToken(jti: string, ttlSeconds: number): Promise<void> {
  if (!jti || ttlSeconds <= 0) return;
  const key = `interviewai:auth:blacklist:${jti}`;

  try {
    const redis = getRedisClient();
    await redis.set(key, 'revoked', 'EX', Math.ceil(ttlSeconds));
  } catch (error) {
    logger.error(`Error blacklisting token with JTI: ${jti}`, error);
  }
}

/**
 * Check whether a JWT JTI has been revoked/blacklisted
 */
export async function isTokenBlacklisted(jti: string): Promise<boolean> {
  if (!jti) return false;
  const key = `interviewai:auth:blacklist:${jti}`;

  try {
    const redis = getRedisClient();
    const result = await redis.exists(key);
    return result === 1;
  } catch (error) {
    logger.error(`Error checking token blacklist for JTI: ${jti}`, error);
    return false; // Fail open if Redis is temporarily unreachable
  }
}
