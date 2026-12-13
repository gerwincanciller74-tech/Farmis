import { Router } from 'express';
import { InputController } from '../controllers/inputController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', InputController.getInputs);
router.post('/', InputController.createInput);
router.put('/:id', InputController.updateInput);
router.delete('/:id', InputController.deleteInput);

// Usage logging
router.post('/usage', InputController.recordUsage);
router.get('/usage', InputController.getUsageHistory);

export default router;
