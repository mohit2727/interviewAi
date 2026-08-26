import { Pool, PoolConfig, QueryResult, QueryResultRow } from 'pg';
import type { DatabaseName } from '@interview-ai/types';
import { logger } from '@interview-ai/utils';

const pools = new Map<DatabaseName, Pool>();

function getDbUrl(dbName: DatabaseName): string {
  // Check specific environment variable first
  const envKey = `${dbName.toUpperCase()}_URL`;
  if (process.env[envKey]) {
    return process.env[envKey] as string;
  }

  // Check generic DATABASE_URL if it matches this dbName
  if (process.env.DATABASE_URL && process.env.DATABASE_URL.includes(dbName)) {
    return process.env.DATABASE_URL;
  }

  // Construct from components or default local dev setup
  const user = process.env.POSTGRES_USER || 'interviewai_user';
  const password = process.env.POSTGRES_PASSWORD || 'interviewai_secure_pass_2026';
  const host = process.env.POSTGRES_HOST || process.env.DATABASE_HOST || 'localhost';
  const port = process.env.POSTGRES_PORT || process.env.DATABASE_PORT || '5432';

  return `postgresql://${user}:${password}@${host}:${port}/${dbName}?sslmode=disable`;
}

export function getPool(dbName: DatabaseName, customConfig?: PoolConfig): Pool {
  if (pools.has(dbName)) {
    return pools.get(dbName)!;
  }

  const connectionString = getDbUrl(dbName);

  const poolConfig: PoolConfig = {
    connectionString,
    max: parseInt(process.env.DB_POOL_MAX || '20', 10),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    ...customConfig,
  };

  const pool = new Pool(poolConfig);

  pool.on('connect', () => {
    logger.info(`🔌 Acquired connection to database: [${dbName}]`);
  });

  pool.on('error', (err) => {
    logger.error(`❌ Unexpected error on idle client for [${dbName}]`, err);
  });

  pools.set(dbName, pool);
  return pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  dbName: DatabaseName,
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  const start = Date.now();
  const pool = getPool(dbName);
  try {
    const res = await pool.query<T>(text, params);
    const duration = Date.now() - start;
    if (duration > 500) {
      logger.warn(`Slow query detected on [${dbName}] (${duration}ms)`, { text });
    }
    return res;
  } catch (error) {
    logger.error(`Database query failed on [${dbName}]`, error, { text });
    throw error;
  }
}

export async function checkDatabaseHealth(dbName: DatabaseName): Promise<boolean> {
  try {
    const pool = getPool(dbName);
    const result = await pool.query('SELECT 1 as health_check');
    return result.rows.length === 1 && result.rows[0].health_check === 1;
  } catch (error) {
    logger.error(`Health check failed for database [${dbName}]`, error);
    return false;
  }
}

export async function closeAllPools(): Promise<void> {
  for (const [name, pool] of pools.entries()) {
    try {
      await pool.end();
      logger.info(`Pool closed for database: [${name}]`);
    } catch (err) {
      logger.error(`Error closing pool for database: [${name}]`, err);
    }
  }
  pools.clear();
}
