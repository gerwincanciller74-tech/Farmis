import { Router } from 'express';
import authRoutes from './authRoutes';
import userRoutes from './userRoutes';
import farmRoutes from './farmRoutes';
import cropRoutes from './cropRoutes';
import livestockRoutes from './livestockRoutes';
import activityRoutes from './activityRoutes';
import inputRoutes from './inputRoutes';
import financeRoutes from './financeRoutes';
import reportRoutes from './reportRoutes';

const apiRouter = Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/farms', farmRoutes);
apiRouter.use('/crops', cropRoutes);
apiRouter.use('/livestock', livestockRoutes);
apiRouter.use('/activities', activityRoutes);
apiRouter.use('/inputs', inputRoutes);
apiRouter.use('/financial-records', financeRoutes);
apiRouter.use('/reports', reportRoutes);

export default apiRouter;
