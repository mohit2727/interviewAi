import dotenv from 'dotenv';
dotenv.config();

import { logger } from '@interview-ai/utils';
import { runAllSeeds } from './runner';
import { closeAllPools } from '../pools';

async function main() {
  try {
    await runAllSeeds();
    process.exit(0);
  } catch (error) {
    logger.error('❌ Seed runner failed', error);
    process.exit(1);
  } finally {
    await closeAllPools();
  }
}

main();
