import { Router } from 'express';
import { CropController } from '../controllers/cropController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', CropController.getCrops);
router.get('/:id', CropController.getCropById);
router.post('/', CropController.createCrop);
router.put('/:id', CropController.updateCrop);
router.delete('/:id', CropController.deleteCrop);

export default router;
