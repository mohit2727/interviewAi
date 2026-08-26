import fs from 'fs';
import path from 'path';
import type { DatabaseName } from '@interview-ai/types';
import { logger } from '@interview-ai/utils';
import { withTransaction } from '../transactions';

interface SeedTask {
  dbName: DatabaseName;
  file: string;
}

const SEED_TASKS: SeedTask[] = [
  { dbName: 'identity_db', file: '003_default_admin.sql' },
  { dbName: 'learning_db', file: '001_skills_taxonomy.sql' },
  { dbName: 'ai_voice_db', file: '002_prompt_templates.sql' },
];

export async function runAllSeeds(): Promise<void> {
  logger.info('🌱 Starting database seeding across microservices...');
  let seedsDir = path.resolve(__dirname, 'sql');
  if (!fs.existsSync(seedsDir)) {
    seedsDir = path.resolve(__dirname, '../../src/seeds/sql');
  }

  for (const task of SEED_TASKS) {
    const filePath = path.join(seedsDir, task.file);
    if (!fs.existsSync(filePath)) {
      logger.warn(`Seed file not found at: ${filePath}`);
      continue;
    }

    const sqlContent = fs.readFileSync(filePath, 'utf-8');
    logger.info(`🌱 Seeding [${task.file}] into [${task.dbName}]...`);

    await withTransaction(task.dbName, async (client) => {
      await client.query(sqlContent);
    });

    logger.info(`✅ Seed completed for [${task.file}] on [${task.dbName}]`);
  }

  logger.info('🎉 All database seed tasks completed successfully!');
}
