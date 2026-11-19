import { Router } from 'express';
import { phoneController } from '../controllers';
import { validate } from '../middlewares/validate.middleware';
import {
  createPhoneSchema,
  updatePhoneSchema,
  phoneIdParamSchema,
} from '../validations';

const router = Router();

router.get('/', phoneController.getPhones);
router.get('/:id', validate({ params: phoneIdParamSchema }), phoneController.getPhoneById);
router.post('/', validate({ body: createPhoneSchema }), phoneController.createPhone);
router.patch(
  '/:id',
  validate({ params: phoneIdParamSchema, body: updatePhoneSchema }),
  phoneController.updatePhone
);
router.delete('/:id', validate({ params: phoneIdParamSchema }), phoneController.deletePhone);

export const phoneRoutes = router;
