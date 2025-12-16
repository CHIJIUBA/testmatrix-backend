import dotenv from 'dotenv';

import server from './app';
import logger from './logger';
dotenv.config();

async function bootstrap(): Promise<void> {
  try {
    await server.start();
  } catch (error) {
    logger.error('Bootstrap failed', { error });
    process.exit(1);
  }
}

bootstrap();
