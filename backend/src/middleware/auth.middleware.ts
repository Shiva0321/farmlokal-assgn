import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { UnauthorizedError } from './error-handler';
import { logger } from '../utils/logger';

export const authMiddleware = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Missing or invalid authorization header');
    }

    const token = authHeader.substring(7);
    
    const isValid = await authService.verifyToken(token);
    
    if (!isValid) {
      throw new UnauthorizedError('Invalid or expired token');
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const optionalAuthMiddleware = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const isValid = await authService.verifyToken(token);
      
      if (isValid) {
        req.userId = 'authenticated-user';
      }
    }
    
    next();
  } catch (error) {
    logger.warn('Optional auth failed:', error);
    next();
  }
};
