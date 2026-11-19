import { createApp } from './app';
import { connectDB } from './config/db';
import { config } from './config/env';

const startServer = async () => {
  // Connect to MongoDB database
  await connectDB();

  const app = createApp();

  app.listen(config.port, () => {
    console.log(`[Server] Running in ${config.nodeEnv} mode on port ${config.port}`);
    console.log(`[Server] Health check available at http://localhost:${config.port}/api/health`);
  });
};

startServer().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});
