import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import { validate } from '../middleware/validate.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { uploadPDF } from '../middleware/upload.middleware';
import { createCatalogueSchema } from '../validators/catalogue.schema';
import { catalogueService } from '../services/catalogue.service';

const router = Router();
router.use(authMiddleware);

router.get('/', asyncHandler(async (req, res) => {
  const result = await catalogueService.getAll(
    parseInt(req.query.page as string) || 1,
    parseInt(req.query.limit as string) || 10
  );
  res.json({ success: true, data: result });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const catalogue = await catalogueService.getById(parseInt(req.params.id));
  res.json({ success: true, data: catalogue });
}));

router.post('/', uploadPDF, validate(createCatalogueSchema), asyncHandler(async (req, res) => {
  const catalogue = await catalogueService.create(req.file!, req.body, req.user!.id);
  res.status(201).json({ success: true, data: catalogue });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  await catalogueService.delete(parseInt(req.params.id));
  res.json({ success: true, message: 'Catalogue deleted' });
}));

router.get('/:id/download', asyncHandler(async (req, res) => {
  const url = await catalogueService.getDownloadUrl(parseInt(req.params.id));
  res.json({ success: true, data: { url } });
}));

export default router;
