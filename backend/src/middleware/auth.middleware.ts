import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { UnauthorizedError } from './error-handler';
import { logger } from '../utils/logger';

// Middleware to verify OAuth2 token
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
    
    // Verify the token
    const isValid = await authService.verifyToken(token);
    
    if (!isValid) {
      throw new UnauthorizedError('Invalid or expired token');
    }

    // Token is valid, continue
    next();
  } catch (error) {
    next(error);
  }
};

// Optional auth middleware - doesn't fail if no token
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
    // Log but don't fail
    logger.warn('Optional auth failed:', error);
    next();
  }
};
