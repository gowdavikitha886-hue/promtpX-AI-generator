import { Router } from 'express';
import { getDashboardStats, deleteAccount } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/dashboard', getDashboardStats);
router.delete('/account', deleteAccount);

export default router;
