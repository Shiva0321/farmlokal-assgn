import { getRedisClient, isRedisAvailable } from '../config/redis';
import { logger } from './logger';

export interface CacheService {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<void>;
  delPattern(pattern: string): Promise<void>;
  exists(key: string): Promise<boolean>;
  setNX(key: string, value: string, ttlSeconds: number): Promise<boolean>;
}

class RedisCacheService implements CacheService {
  private defaultTtl: number = 300; // 5 minutes

  async get<T>(key: string): Promise<T | null> {
    if (!isRedisAvailable()) {
      return null;
    }
    try {
      const redis = getRedisClient();
      const data = await redis.get(key);
      if (data) {
        return JSON.parse(data) as T;
      }
      return null;
    } catch (error) {
      logger.error(`Cache GET error for key ${key}:`, error);
      return null;
    }
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    if (!isRedisAvailable()) {
      return;
    }
    try {
      const redis = getRedisClient();
      const ttl = ttlSeconds || this.defaultTtl;
      await redis.setEx(key, ttl, JSON.stringify(value));
    } catch (error) {
      logger.error(`Cache SET error for key ${key}:`, error);
    }
  }

  async del(key: string): Promise<void> {
    if (!isRedisAvailable()) {
      return;
    }
    try {
      const redis = getRedisClient();
      await redis.del(key);
    } catch (error) {
      logger.error(`Cache DEL error for key ${key}:`, error);
    }
  }

  async delPattern(pattern: string): Promise<void> {
    if (!isRedisAvailable()) {
      return;
    }
    try {
      const redis = getRedisClient();
      let cursor: string = '0';
      do {
        const result = await redis.scan(cursor, { MATCH: pattern, COUNT: 100 });
        cursor = String(result.cursor);
        if (result.keys.length > 0) {
          await redis.del(result.keys);
        }
      } while (cursor !== '0');
    } catch (error) {
      logger.error(`Cache DEL PATTERN error for ${pattern}:`, error);
    }
  }

  async exists(key: string): Promise<boolean> {
    if (!isRedisAvailable()) {
      return false;
    }
    try {
      const redis = getRedisClient();
      return (await redis.exists(key)) === 1;
    } catch (error) {
      logger.error(`Cache EXISTS error for key ${key}:`, error);
      return false;
    }
  }

  // Set if not exists - useful for distributed locks
  async setNX(key: string, value: string, ttlSeconds: number): Promise<boolean> {
    if (!isRedisAvailable()) {
      return false;
    }
    try {
      const redis = getRedisClient();
      const result = await redis.setNX(key, value);
      if (result) {
        await redis.expire(key, ttlSeconds);
      }
      return Boolean(result);
    } catch (error) {
      logger.error(`Cache SETNX error for key ${key}:`, error);
      return false;
    }
  }
}

export const cacheService = new RedisCacheService();
