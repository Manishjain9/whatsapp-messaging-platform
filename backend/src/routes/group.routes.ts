import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import { validate } from '../middleware/validate.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { createGroupSchema, updateGroupSchema, addCustomersToGroupSchema } from '../validators/group.schema';
import { groupService } from '../services/group.service';

const router = Router();
router.use(authMiddleware);

router.get('/', asyncHandler(async (req, res) => {
  const groups = await groupService.getAll(req.user?.id);
  res.json({ success: true, data: groups });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const group = await groupService.getById(parseInt(req.params.id));
  res.json({ success: true, data: group });
}));

router.post('/', validate(createGroupSchema), asyncHandler(async (req, res) => {
  const group = await groupService.create(req.body, req.user!.id);
  res.status(201).json({ success: true, data: group });
}));

router.put('/:id', validate(updateGroupSchema), asyncHandler(async (req, res) => {
  const group = await groupService.update(parseInt(req.params.id), req.body);
  res.json({ success: true, data: group });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  await groupService.delete(parseInt(req.params.id));
  res.json({ success: true, message: 'Group deleted' });
}));

router.post('/:id/customers', validate(addCustomersToGroupSchema), asyncHandler(async (req, res) => {
  const group = await groupService.addCustomers(parseInt(req.params.id), req.body.customerIds);
  res.json({ success: true, data: group });
}));

router.delete('/:id/customers/:customerId', asyncHandler(async (req, res) => {
  const group = await groupService.removeCustomer(parseInt(req.params.id), parseInt(req.params.customerId));
  res.json({ success: true, data: group });
}));

export default router;
