import { Router } from 'express';
import { phoneRoutes } from './phone.routes';
import { caseRoutes } from './case.routes';

const router = Router();

// Health check endpoint
router.get('/health', (_req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    mode: 'offline-sqlite', 
    timestamp: new Date().toISOString() 
  });
});

router.use('/phones', phoneRoutes);
router.use('/cases', caseRoutes);

// Sync disabled notice
router.use('/sync', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Synchronization is currently disabled. Running in 100% offline SQLite mode.',
  });
});

export const apiRoutes = router;
