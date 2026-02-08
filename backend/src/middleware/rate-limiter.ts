import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { getRedisClient, isRedisAvailable } from '../config/redis';
import { config } from '../config/env';
import { Request, Response } from 'express';
import { logger } from '../utils/logger';

// Create rate limiter with Redis store or memory fallback
export const createRateLimiter = (options?: {
  windowMs?: number;
  max?: number;
  keyPrefix?: string;
}) => {
  const windowMs = options?.windowMs || config.rateLimit.windowMs;
  const max = options?.max || config.rateLimit.maxRequests;
  const keyPrefix = options?.keyPrefix || 'rl:';

  // Use Redis store if available, otherwise fall back to memory store
  const storeConfig = isRedisAvailable()
    ? {
        store: new RedisStore({
          sendCommand: (...args: string[]) => getRedisClient().sendCommand(args),
          prefix: keyPrefix,
        }),
      }
    : {}; // Memory store is default

  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    ...storeConfig,
    keyGenerator: (req: Request) => {
      // Use X-Forwarded-For if behind proxy, otherwise use connection IP
      const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0].trim() || 
                 req.socket.remoteAddress || 
                 'unknown';
      // Add user ID if authenticated for better rate limiting
      return req.userId ? `${ip}:${req.userId}` : ip;
    },
    handler: (req: Request, res: Response) => {
      logger.warn(`Rate limit exceeded for ${req.ip} on ${req.path}`);
      res.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests, please try again later.',
          retryAfter: Math.ceil(windowMs / 1000),
        },
      });
    },
    skip: (req: Request) => {
      // Skip rate limiting for health check endpoints
      return req.path === '/health' || req.path === '/metrics';
    },
  });
};

// Stricter rate limiter for auth endpoints
export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 requests per 15 minutes
  keyPrefix: 'rl:auth:',
});

// General API rate limiter
export const apiRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute
  keyPrefix: 'rl:api:',
});

// Heavy endpoint rate limiter (for search, etc.)
export const heavyRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 30,
  keyPrefix: 'rl:heavy:',
});
