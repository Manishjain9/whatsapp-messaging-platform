import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import { webhookHandler } from '../services/whatsapp/webhook.handler';

const router = Router();

router.get('/webhook', (req, res) => {
  const verify_token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (verify_token === process.env.WHATSAPP_VERIFY_TOKEN) {
    res.send(challenge);
  } else {
    res.status(403).send('Forbidden');
  }
});

router.post('/webhook', asyncHandler(async (req, res) => {
  const signature = req.headers['x-hub-signature-256'] as string;
  const body = JSON.stringify(req.body);

  if (!webhookHandler.verifyWebhookSignature(body, signature.replace('sha256=', ''))) {
    return res.status(403).send('Forbidden');
  }

  await webhookHandler.handleWebhook(req.body);
  res.send('ok');
}));

export default router;
