import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import { validate } from '../middleware/validate.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { uploadCSV } from '../middleware/upload.middleware';
import { createCustomerSchema, updateCustomerSchema } from '../validators/customer.schema';
import { customerService } from '../services/customer.service';

const router = Router();

router.use(authMiddleware);

router.get('/', asyncHandler(async (req, res) => {
  const result = await customerService.getAll(
    parseInt(req.query.page as string) || 1,
    parseInt(req.query.limit as string) || 10,
    req.query.search as string,
    req.query.company as string,
    req.query.city as string,
    req.query.state as string,
    req.query.category as string
  );
  res.json({ success: true, data: result });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const customer = await customerService.getById(parseInt(req.params.id));
  res.json({ success: true, data: customer });
}));

router.post('/', validate(createCustomerSchema), asyncHandler(async (req, res) => {
  const customer = await customerService.create(req.body, req.user!.id);
  res.status(201).json({ success: true, data: customer });
}));

router.put('/:id', validate(updateCustomerSchema), asyncHandler(async (req, res) => {
  const customer = await customerService.update(parseInt(req.params.id), req.body);
  res.json({ success: true, data: customer });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  await customerService.delete(parseInt(req.params.id));
  res.json({ success: true, message: 'Customer deleted' });
}));

router.post('/import', uploadCSV, asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'CSV file is required' });
  }
  const result = await customerService.importFromCSV(req.file.buffer.toString(), req.user!.id);
  res.json({ success: true, data: result });
}));

router.get('/export', asyncHandler(async (req, res) => {
  const csv = await customerService.exportToCSV();
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="customers.csv"');
  res.send(csv);
}));

export default router;
