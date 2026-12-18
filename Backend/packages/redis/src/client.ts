import Redis, { RedisOptions } from 'ioredis';
import { logger } from '@interview-ai/utils';

let redisInstance: Redis | null = null;

export function getRedisClient(options?: RedisOptions): Redis {
  if (redisInstance) {
    return redisInstance;
  }

  const host = process.env.REDIS_HOST || '127.0.0.1';
  const port = parseInt(process.env.REDIS_PORT || '6379', 10);
  const password = process.env.REDIS_PASSWORD || undefined;
  const redisUrl = process.env.REDIS_URL;

  const defaultOptions: RedisOptions = {
    host,
    port,
    password,
    lazyConnect: true,
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      const delay = Math.min(times * 200, 3000);
      logger.warn(`Redis connection retry attempt ${times} after ${delay}ms`);
      return delay;
    },
    enableReadyCheck: true,
    autoResubscribe: true,
    ...options,
  };

  redisInstance = redisUrl ? new Redis(redisUrl, defaultOptions) : new Redis(defaultOptions);

  redisInstance.on('connect', () => {
    logger.info(`⚡ Connected to Redis at ${redisUrl || `${host}:${port}`}`);
  });

  redisInstance.on('ready', () => {
    logger.info('✅ Redis client is ready to accept commands');
  });

  redisInstance.on('error', (err) => {
    logger.error('❌ Redis client connection error', err);
  });

  redisInstance.on('close', () => {
    logger.warn('⚠️ Redis client connection closed');
  });

  return redisInstance;
}

export async function checkRedisHealth(): Promise<boolean> {
  try {
    const client = getRedisClient();
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('Redis health check timed out')), 1000);
    });
    const result = await Promise.race([client.ping(), timeout]).finally(() => {
      if (timer) clearTimeout(timer);
    });
    return result === 'PONG';
  } catch (error) {
    logger.error('Redis health check failed', error);
    return false;
  }
}

export async function closeRedisClient(): Promise<void> {
  if (redisInstance) {
    await redisInstance.quit();
    redisInstance = null;
    logger.info('Redis client disconnected cleanly');
  }
}
