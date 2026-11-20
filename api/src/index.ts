import { createApp } from './app';
import { config } from './config/env';
import { getLocalDb } from './local-db';

const startServer = async () => {
  // Initialize SQLite database (100% offline-first)
  getLocalDb();
  console.log('[Database] 100% Offline SQLite database initialized.');

  const app = createApp();

  app.listen(config.port, () => {
    console.log(`[Server] Running in ${config.nodeEnv} mode on port ${config.port}`);
    console.log(`[Server] API available at http://localhost:${config.port}/api`);
    console.log(`[Server] Health check: http://localhost:${config.port}/api/health`);
  });
};

startServer().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});
