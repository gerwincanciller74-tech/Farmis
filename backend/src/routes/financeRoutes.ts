import { Router } from 'express';
import { FinanceController } from '../controllers/financeController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/categories', FinanceController.getCategories);
router.get('/', FinanceController.getRecords);
router.post('/', FinanceController.createRecord);
router.put('/:id', FinanceController.updateRecord);
router.delete('/:id', FinanceController.deleteRecord);

export default router;
