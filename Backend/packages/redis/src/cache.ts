import type { CacheOptions } from '@interview-ai/types';
import { logger } from '@interview-ai/utils';
import { getRedisClient } from './client';

// Process-local L1 Memory Cache (Map with timestamps)
interface L1CacheEntry<T> {
  data: T;
  expiresAt: number;
}
const l1Cache = new Map<string, L1CacheEntry<unknown>>();

// Periodic cleanup of expired L1 entries every 60s
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of l1Cache.entries()) {
    if (v.expiresAt <= now) {
      l1Cache.delete(k);
    }
  }
}, 60000).unref();

/**
 * Applies a random 5-10% jitter to TTL to prevent simultaneous cache stampede
 */
function applyJitter(ttlSeconds: number): number {
  const jitterFactor = 1 + (Math.random() * 0.1 - 0.05); // 0.95 to 1.05
  return Math.max(1, Math.round(ttlSeconds * jitterFactor));
}

/**
 * Retrieve an item from L1 in-process memory or L2 Redis distributed cache
 */
export async function getCache<T>(key: string): Promise<T | null> {
  const fullKey = key.startsWith('interviewai:') ? key : `interviewai:cache:${key}`;

  // 1. Check L1 Memory Cache
  const l1Entry = l1Cache.get(fullKey);
  if (l1Entry && l1Entry.expiresAt > Date.now()) {
    return l1Entry.data as T;
  }

  // 2. Check L2 Redis Cache
  try {
    const redis = getRedisClient();
    const raw = await redis.get(fullKey);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as T;

    // Populate L1 cache for fast subsequent reads (default 30s)
    l1Cache.set(fullKey, { data: parsed, expiresAt: Date.now() + 30000 });
    return parsed;
  } catch (error) {
    logger.error(`Error reading from cache key: ${fullKey}`, error);
    return null;
  }
}

/**
 * Set an item in both L1 memory cache and L2 Redis distributed cache
 */
export async function setCache<T>(
  key: string,
  value: T,
  options: CacheOptions = {}
): Promise<void> {
  const { ttlSeconds = 300 } = options;
  const fullKey = key.startsWith('interviewai:') ? key : `interviewai:cache:${key}`;
  const effectiveTtl = applyJitter(ttlSeconds);

  // Set L1 memory cache
  l1Cache.set(fullKey, {
    data: value,
    expiresAt: Date.now() + Math.min(effectiveTtl * 1000, 60000),
  });

  // Set L2 Redis Cache
  try {
    const redis = getRedisClient();
    await redis.set(fullKey, JSON.stringify(value), 'EX', effectiveTtl);
  } catch (error) {
    logger.error(`Error setting cache key: ${fullKey}`, error);
  }
}

/**
 * Cache-Aside with Mutex Lock to prevent Cache Stampede (Thundering Herd)
 */
export async function getOrSetCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: CacheOptions = {}
): Promise<T> {
  const { ttlSeconds = 300, lockTimeoutSeconds = 5 } = options;
  const fullKey = key.startsWith('interviewai:') ? key : `interviewai:cache:${key}`;

  // 1. Try to read from cache
  const cached = await getCache<T>(fullKey);
  if (cached !== null && cached !== undefined) {
    return cached;
  }

  // 2. Cache miss -> acquire distributed single-flight lock
  const redis = getRedisClient();
  const lockKey = `interviewai:lock:${fullKey}`;
  const lockToken = Math.random().toString(36).substring(2);

  let lockAcquired = false;
  try {
    const res = await redis.set(lockKey, lockToken, 'EX', lockTimeoutSeconds, 'NX');
    lockAcquired = res === 'OK';
  } catch {
    lockAcquired = false;
  }

  if (!lockAcquired) {
    // Another worker is populating the cache. Wait briefly and retry reading.
    await new Promise((resolve) => setTimeout(resolve, 150));
    const retryCached = await getCache<T>(fullKey);
    if (retryCached !== null && retryCached !== undefined) {
      return retryCached;
    }
  }

  // 3. Compute/Fetch the fresh data
  try {
    const freshData = await fetcher();
    await setCache(fullKey, freshData, { ttlSeconds });
    return freshData;
  } finally {
    // 4. Release lock safely if this process acquired it
    if (lockAcquired) {
      try {
        const releaseScript = `
          if redis.call("get", KEYS[1]) == ARGV[1] then
            return redis.call("del", KEYS[1])
          else
            return 0
          end
        `;
        await redis.eval(releaseScript, 1, lockKey, lockToken);
      } catch (err) {
        logger.warn(`Failed to release lock for ${lockKey}`, { error: err });
      }
    }
  }
}

/**
 * Invalidate a specific cache key from L1 and L2
 */
export async function invalidateCache(key: string): Promise<void> {
  const fullKey = key.startsWith('interviewai:') ? key : `interviewai:cache:${key}`;
  l1Cache.delete(fullKey);

  try {
    const redis = getRedisClient();
    await redis.del(fullKey);
  } catch (error) {
    logger.error(`Failed to invalidate cache key ${fullKey}`, error);
  }
}

/**
 * Invalidate multiple keys matching a glob pattern (e.g. `interviewai:cache:learning:*`)
 */
export async function invalidateCacheByPattern(pattern: string): Promise<void> {
  const fullPattern = pattern.startsWith('interviewai:') ? pattern : `interviewai:cache:${pattern}`;

  // Clear matching L1 keys
  for (const k of l1Cache.keys()) {
    if (k.includes(pattern)) {
      l1Cache.delete(k);
    }
  }

  try {
    const redis = getRedisClient();
    const stream = redis.scanStream({ match: fullPattern, count: 100 });
    const keysToDelete: string[] = [];

    stream.on('data', (keys: string[]) => {
      keysToDelete.push(...keys);
    });

    await new Promise<void>((resolve, reject) => {
      stream.on('end', async () => {
        if (keysToDelete.length > 0) {
          await redis.del(...keysToDelete);
        }
        resolve();
      });
      stream.on('error', reject);
    });
  } catch (error) {
    logger.error(`Failed to invalidate pattern: ${fullPattern}`, error);
  }
}
