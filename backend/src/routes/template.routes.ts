import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import { validate } from '../middleware/validate.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { createTemplateSchema, updateTemplateSchema } from '../validators/template.schema';
import { templateService } from '../services/template.service';

const router = Router();
router.use(authMiddleware);

router.get('/', asyncHandler(async (req, res) => {
  const templates = await templateService.getAll(req.user?.id);
  res.json({ success: true, data: templates });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const template = await templateService.getById(parseInt(req.params.id));
  res.json({ success: true, data: template });
}));

router.post('/', validate(createTemplateSchema), asyncHandler(async (req, res) => {
  const template = await templateService.create(req.body, req.user!.id);
  res.status(201).json({ success: true, data: template });
}));

router.put('/:id', validate(updateTemplateSchema), asyncHandler(async (req, res) => {
  const template = await templateService.update(parseInt(req.params.id), req.body);
  res.json({ success: true, data: template });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  await templateService.delete(parseInt(req.params.id));
  res.json({ success: true, message: 'Template deleted' });
}));

export default router;
