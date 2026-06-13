import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import { validate } from '../middleware/validate.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { authLimiter } from '../middleware/rateLimit.middleware';
import { loginSchema, registerSchema } from '../validators/auth.schema';
import { authService } from '../services/auth.service';

const router = Router();

router.post('/login', authLimiter, validate(loginSchema), asyncHandler(async (req, res) => {
  const result = await authService.login(req.body.email, req.body.password);
  res.json({ success: true, data: result });
}));

router.post('/register', validate(registerSchema), asyncHandler(async (req, res) => {
  const result = await authService.register(req.body.name, req.body.email, req.body.password);
  res.status(201).json({ success: true, data: result });
}));

router.get('/me', authMiddleware, asyncHandler(async (req, res) => {
  const user = await authService.getUser(req.user!.id);
  res.json({ success: true, data: user });
}));

export default router;
