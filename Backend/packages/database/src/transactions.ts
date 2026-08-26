import { PoolClient } from 'pg';
import type { DatabaseName } from '@interview-ai/types';
import { logger } from '@interview-ai/utils';
import { getPool } from './pools';

/**
 * Execute a unit of work inside a single PostgreSQL transaction
 */
export async function withTransaction<T>(
  dbName: DatabaseName,
  callback: (client: PoolClient) => Promise<T>
): Promise<T> {
  const pool = getPool(dbName);
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error(`Transaction rolled back on [${dbName}]`, error);
    throw error;
  } finally {
    client.release();
  }
}
