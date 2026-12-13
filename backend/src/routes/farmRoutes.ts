import { Router } from 'express';
import { FarmController } from '../controllers/farmController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', FarmController.getFarms);
router.get('/:id', FarmController.getFarmById);
router.post('/', FarmController.createFarm);
router.put('/:id', FarmController.updateFarm);
router.delete('/:id', FarmController.deleteFarm);

export default router;
