import { Router } from 'express';
import { LivestockController } from '../controllers/livestockController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', LivestockController.getLivestock);

// Pregnancy monitoring routes (must come before /:id)
router.get('/pregnancies', LivestockController.getPregnancies);
router.post('/pregnancy', LivestockController.addPregnancyRecord);
router.put('/pregnancy/:id', LivestockController.updatePregnancyRecord);
router.delete('/pregnancy/:id', LivestockController.deletePregnancyRecord);

// Health record delete route (must come before /:id)
router.delete('/health/:id', LivestockController.deleteHealthRecord);

router.get('/:id', LivestockController.getLivestockById);
router.post('/', LivestockController.createLivestock);
router.put('/:id', LivestockController.updateLivestock);
router.delete('/:id', LivestockController.deleteLivestock);

// Livestock-specific sub-routes
router.post('/:id/health', LivestockController.addHealthRecord);
router.post('/:id/pregnancy', LivestockController.addPregnancyRecord);

export default router;
