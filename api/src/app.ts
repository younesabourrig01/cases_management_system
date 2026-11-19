import express, { type Application, type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { apiRoutes } from './routes';
import { errorHandler } from './middlewares/error.middleware';

export const createApp = (): Application => {
  const app = express();

  // Core Security & Utility Middlewares
  app.use(helmet());
  app.use(
    cors({
      origin: '*', // Open access as requested (no auth / simple management system)
      credentials: true,
    })
  );
  app.use(morgan('dev'));
  app.use(compression());
  app.use(cookieParser());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Root welcome route
  app.get('/', (_req: Request, res: Response) => {
    res.json({
      name: 'Phone & Cases Management API',
      status: 'active',
      endpoints: {
        health: '/api/health',
        phones: '/api/phones',
        cases: '/api/cases',
      },
    });
  });

  // Mount API routes
  app.use('/api', apiRoutes);

  // 404 Not Found Handler
  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: 'Route not found',
    });
  });

  // Global Error Handler Middleware
  app.use(errorHandler);

  return app;
};
