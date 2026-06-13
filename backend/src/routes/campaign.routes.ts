import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import { validate } from '../middleware/validate.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { campaignLimiter } from '../middleware/rateLimit.middleware';
import { createCampaignSchema } from '../validators/campaign.schema';
import { campaignService } from '../services/campaign.service';

const router = Router();
router.use(authMiddleware);

router.get('/', asyncHandler(async (req, res) => {
  const result = await campaignService.getAll(
    parseInt(req.query.page as string) || 1,
    parseInt(req.query.limit as string) || 10,
    req.user?.id
  );
  res.json({ success: true, data: result });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const campaign = await campaignService.getById(parseInt(req.params.id));
  res.json({ success: true, data: campaign });
}));

router.post('/', validate(createCampaignSchema), campaignLimiter, asyncHandler(async (req, res) => {
  const campaign = await campaignService.create(req.body, req.user!.id);
  res.status(201).json({ success: true, data: campaign });
}));

router.post('/:id/send', campaignLimiter, asyncHandler(async (req, res) => {
  const campaign = await campaignService.send(parseInt(req.params.id));
  res.json({ success: true, data: campaign });
}));

router.post('/:id/schedule', asyncHandler(async (req, res) => {
  const campaign = await campaignService.schedule(parseInt(req.params.id), new Date(req.body.scheduledAt));
  res.json({ success: true, data: campaign });
}));

router.post('/:id/cancel', asyncHandler(async (req, res) => {
  const campaign = await campaignService.cancel(parseInt(req.params.id));
  res.json({ success: true, data: campaign });
}));

router.get('/:id/stats', asyncHandler(async (req, res) => {
  const stats = await campaignService.getStats(parseInt(req.params.id));
  res.json({ success: true, data: stats });
}));

export default router;
