import { createClient, RedisClientType } from 'redis';
import { config } from './env';
import { logger } from '../utils/logger';

let redisClient: RedisClientType | null = null;
let redisAvailable = false;

export const initializeRedis = async (): Promise<RedisClientType | null> => {
  try {
    redisClient = createClient({
      socket: {
        host: config.redis.host,
        port: config.redis.port,
        connectTimeout: 5000, // 5 second timeout
        reconnectStrategy: (retries) => {
          if (retries > 3) {
            logger.warn('Redis connection failed after 3 retries, continuing without Redis');
            return false; // Stop reconnecting
          }
          return Math.min(retries * 100, 1000);
        },
      },
      password: config.redis.password || undefined,
    });

    redisClient.on('error', (err) => {
      logger.error('Redis Client Error:', err);
      redisAvailable = false;
    });

    redisClient.on('connect', () => {
      logger.info('✓ Redis client connected');
      redisAvailable = true;
    });

    redisClient.on('reconnecting', () => {
      logger.warn('Redis client reconnecting');
      redisAvailable = false;
    });

    await redisClient.connect();
    redisAvailable = true;
    return redisClient;
  } catch (error) {
    logger.warn('Redis initialization failed, continuing without Redis caching:', error instanceof Error ? error.message : error);
    redisClient = null;
    redisAvailable = false;
    return null;
  }
};

export const getRedisClient = (): RedisClientType => {
  if (!redisClient || !redisAvailable) {
    throw new Error('Redis client not available');
  }
  return redisClient;
};

export const isRedisAvailable = (): boolean => {
  return redisAvailable && redisClient !== null;
};

export const closeRedis = async (): Promise<void> => {
  if (redisClient && redisAvailable) {
    try {
      await redisClient.quit();
      logger.info('Redis connection closed');
      redisAvailable = false;
    } catch (error) {
      logger.warn('Error closing Redis connection:', error);
    }
  }
};

export { redisClient };
