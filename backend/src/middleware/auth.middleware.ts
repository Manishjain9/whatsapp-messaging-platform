import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { createError } from '../utils/errors';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      throw createError.unauthorized('No token provided');
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as {
      id: number;
      email: string;
      role: string;
    };

    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role as any,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw createError.unauthorized('Token expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw createError.unauthorized('Invalid token');
    }
    throw error;
  }
};
