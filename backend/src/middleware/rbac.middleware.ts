import { Request, Response, NextFunction } from 'express';
import { UserRole } from '@prisma/client';
import { createError } from '../utils/errors';

export const requireRole = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw createError.unauthorized();
    }

    if (!roles.includes(req.user.role)) {
      throw createError.forbidden('Insufficient permissions');
    }

    next();
  };
};

export const requireAdmin = requireRole(UserRole.ADMIN);
export const requireManagerOrAdmin = requireRole(UserRole.ADMIN, UserRole.MANAGER);
