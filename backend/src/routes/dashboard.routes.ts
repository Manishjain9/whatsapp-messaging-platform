import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { dashboardService } from '../services/dashboard.service';

const router = Router();
router.use(authMiddleware);

router.get('/stats', asyncHandler(async (req, res) => {
  const stats = await dashboardService.getStats();
  res.json({ success: true, data: stats });
}));

export default router;
