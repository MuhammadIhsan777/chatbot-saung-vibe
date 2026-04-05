import { Request, Response, NextFunction } from 'express';
import { sendError } from '@/utils/response.js';
import { verifyToken } from '@/utils/jwt.js';
import { AuthPayload } from '@/types/index.js';

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export const authMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      sendError(res, 'No token provided', 'Unauthorized', 401);
      return;
    }

    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    sendError(res, 'Invalid token', 'Unauthorized', 401);
  }
};

export const adminMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user || req.user.role !== 'admin') {
    sendError(res, 'Admin access required', 'Forbidden', 403);
    return;
  }
  next();
};
