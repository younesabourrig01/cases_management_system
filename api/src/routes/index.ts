import { Router } from 'express';
import { phoneRoutes } from './phone.routes';
import { caseRoutes } from './case.routes';
import { phoneRepo } from '../local-db/phone.repo';
import { caseRepo } from '../local-db/case.repo';

const router = Router();

// Health check endpoint
router.get('/health', (_req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    mode: 'offline-sqlite', 
    timestamp: new Date().toISOString() 
  });
});

// Overall stats endpoint for top-level indicators
router.get('/stats', (_req, res) => {
  const totalPhones = phoneRepo.getTotalCount();
  const totalCases = caseRepo.getTotalCount();
  const totalStock = caseRepo.getTotalStock();
  const lowStockCount = caseRepo.getLowStockCount(5);
  const brands = phoneRepo.getAllBrands();
  res.status(200).json({
    success: true,
    data: {
      totalPhones,
      totalCases,
      totalStock,
      lowStockCount,
      brands,
    },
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
