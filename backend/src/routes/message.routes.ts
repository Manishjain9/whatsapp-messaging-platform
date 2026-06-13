import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { messageService } from '../services/message.service';

const router = Router();
router.use(authMiddleware);

router.get('/history', asyncHandler(async (req, res) => {
  const customerId = parseInt(req.query.customerId as string);
  const result = await messageService.getHistoryForCustomer(
    customerId,
    parseInt(req.query.page as string) || 1,
    parseInt(req.query.limit as string) || 20
  );
  res.json({ success: true, data: result });
}));

router.post('/send', asyncHandler(async (req, res) => {
  const message = await messageService.sendDirectMessage(
    req.body.customerId,
    req.body.content,
    req.body.whatsappAccountId
  );
  res.status(201).json({ success: true, data: message });
}));

router.post('/:id/retry', asyncHandler(async (req, res) => {
  const message = await messageService.retryFailedMessage(parseInt(req.params.id));
  res.json({ success: true, data: message });
}));

export default router;
