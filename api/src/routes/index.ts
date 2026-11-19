import { Router } from 'express';
import { phoneRoutes } from './phone.routes';
import { caseRoutes } from './case.routes';
import { syncRoutes } from './sync.routes';

const router = Router();

// Health check endpoint
router.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

router.use('/phones', phoneRoutes);
router.use('/cases', caseRoutes);
router.use('/sync', syncRoutes);

export const apiRoutes = router;
