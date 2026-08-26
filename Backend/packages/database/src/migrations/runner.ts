import fs from 'fs';
import path from 'path';
import type { DatabaseName } from '@interview-ai/types';
import { logger } from '@interview-ai/utils';
import { getPool, query } from '../pools';
import { withTransaction } from '../transactions';

interface MigrationFolderMapping {
  dbName: DatabaseName;
  folderName: string;
}

const DATABASE_MAPPINGS: MigrationFolderMapping[] = [
  { dbName: 'identity_db', folderName: 'identity' },
  { dbName: 'interview_db', folderName: 'interview' },
  { dbName: 'ai_voice_db', folderName: 'ai_voice' },
  { dbName: 'learning_db', folderName: 'learning' },
];

async function ensureMigrationTable(dbName: DatabaseName): Promise<void> {
  const ddl = `
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255) UNIQUE NOT NULL,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;
  await query(dbName, ddl);
}

async function getAppliedMigrations(dbName: DatabaseName): Promise<Set<string>> {
  const res = await query<{ name: string }>(
    dbName,
    'SELECT name FROM schema_migrations ORDER BY applied_at ASC'
  );
  return new Set(res.rows.map((row) => row.name));
}

export async function runMigrationsForDatabase(
  dbName: DatabaseName,
  folderName: string
): Promise<void> {
  logger.info(`🔄 Running migrations for database: [${dbName}]`);
  await ensureMigrationTable(dbName);
  const applied = await getAppliedMigrations(dbName);

  let migrationsDir = path.resolve(__dirname, 'sql', folderName);
  if (!fs.existsSync(migrationsDir)) {
    migrationsDir = path.resolve(__dirname, '../../src/migrations/sql', folderName);
  }
  if (!fs.existsSync(migrationsDir)) {
    logger.warn(`No migration directory found at: ${migrationsDir}`);
    return;
  }

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    if (applied.has(file)) {
      logger.info(`⏭️  Skipping already applied migration: [${file}] on [${dbName}]`);
      continue;
    }

    const filePath = path.join(migrationsDir, file);
    const sqlContent = fs.readFileSync(filePath, 'utf-8');

    logger.info(`🚀 Applying migration: [${file}] on [${dbName}]...`);
    await withTransaction(dbName, async (client) => {
      await client.query(sqlContent);
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
    });

    logger.info(`✅ Successfully applied migration: [${file}] on [${dbName}]`);
  }
}

export async function runAllMigrations(): Promise<void> {
  logger.info('🏁 Starting schema migrations across all isolated microservice databases...');
  for (const mapping of DATABASE_MAPPINGS) {
    await runMigrationsForDatabase(mapping.dbName, mapping.folderName);
  }
  logger.info('🎉 All database migrations completed successfully!');
}
