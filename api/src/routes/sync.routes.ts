import { Router } from 'express';
import { syncData } from '../controllers/sync.controller';
import { validate } from '../middlewares/validate.middleware';
import { syncPayloadSchema } from '../validations/sync.validation';

const router = Router();

// Full 2-way sync endpoint
router.post('/', validate({ body: syncPayloadSchema }), syncData);

export const syncRoutes = router;
