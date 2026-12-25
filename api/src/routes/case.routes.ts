import { Router } from 'express';
import { caseController } from '../controllers';
import { validate } from '../middlewares/validate.middleware';
import {
  createCaseSchema,
  updateCaseSchema,
  adjustStockSchema,
  caseIdParamSchema,
  phoneIdParamForCasesSchema,
} from '../validations';

const router = Router();

// Get all cases (optional ?phoneId=... query)
router.get('/', caseController.getCases);

// Get cases by phone id: /api/cases/phone/:phoneId
router.get(
  '/phone/:phoneId',
  validate({ params: phoneIdParamForCasesSchema }),
  caseController.getCasesByPhone
);
router.get('/:id', validate({ params: caseIdParamSchema }), caseController.getCaseById);
router.post('/', validate({ body: createCaseSchema }), caseController.createCase);
router.patch(
  '/:id',
  validate({ params: caseIdParamSchema, body: updateCaseSchema }),
  caseController.updateCase
);
router.patch(
  '/:id/stock',
  validate({ params: caseIdParamSchema, body: adjustStockSchema }),
  caseController.adjustCaseStock
);
router.delete('/:id', validate({ params: caseIdParamSchema }), caseController.deleteCase);

export const caseRoutes = router;
