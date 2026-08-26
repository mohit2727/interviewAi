import dotenv from 'dotenv';
dotenv.config();

import { logger } from '@interview-ai/utils';
import { runAllMigrations } from './runner';
import { closeAllPools } from '../pools';

async function main() {
  try {
    await runAllMigrations();
    process.exit(0);
  } catch (error) {
    logger.error('❌ Migration runner failed', error);
    process.exit(1);
  } finally {
    await closeAllPools();
  }
}

main();
