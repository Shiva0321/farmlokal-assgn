import axios from 'axios';
import { config } from '../config/env';
import { cacheService } from '../utils/cache';
import { logger } from '../utils/logger';
import { OAuthToken } from '../types';

const TOKEN_CACHE_KEY = 'oauth:access_token';
const TOKEN_LOCK_KEY = 'oauth:token_lock';
const TOKEN_LOCK_TTL = 10; // 10 seconds

class AuthService {
  private refreshPromise: Promise<OAuthToken> | null = null;

  /**
   * Get a valid access token.
   * Uses Redis caching and prevents concurrent token fetches.
   */
  async getAccessToken(): Promise<string> {
    // Try to get token from cache
    const cachedToken = await cacheService.get<OAuthToken>(TOKEN_CACHE_KEY);
    
    if (cachedToken && cachedToken.expiresAt > Date.now() + 60000) {
      // Token exists and is valid for at least 1 more minute
      return cachedToken.accessToken;
    }

    // Token needs refresh - use lock to prevent concurrent fetches
    return this.refreshTokenWithLock();
  }

  /**
   * Refresh token with distributed lock to prevent concurrent fetches
   */
  private async refreshTokenWithLock(): Promise<string> {
    // Check if there's already a refresh in progress (local)
    if (this.refreshPromise) {
      const token = await this.refreshPromise;
      return token.accessToken;
    }

    // Try to acquire distributed lock
    const lockAcquired = await cacheService.setNX(TOKEN_LOCK_KEY, '1', TOKEN_LOCK_TTL);

    if (!lockAcquired) {
      // Another instance is refreshing, wait and retry
      logger.info('Another instance is refreshing token, waiting...');
      await this.sleep(1000);
      return this.getAccessToken();
    }

    try {
      // Double-check cache after acquiring lock
      const cachedToken = await cacheService.get<OAuthToken>(TOKEN_CACHE_KEY);
      if (cachedToken && cachedToken.expiresAt > Date.now() + 60000) {
        return cachedToken.accessToken;
      }

      // Fetch new token
      this.refreshPromise = this.fetchNewToken();
      const token = await this.refreshPromise;
      
      // Cache the token
      await cacheService.set(
        TOKEN_CACHE_KEY,
        token,
        token.expiresIn - 60 // Cache for slightly less than expiry
      );

      logger.info('Successfully fetched and cached new access token');
      return token.accessToken;
    } finally {
      this.refreshPromise = null;
      await cacheService.del(TOKEN_LOCK_KEY);
    }
  }

  /**
   * Fetch new token from OAuth provider
   */
  private async fetchNewToken(): Promise<OAuthToken> {
    logger.info('Fetching new OAuth token...');

    try {
      const response = await axios.post(
        config.oauth.tokenUrl,
        {
          grant_type: 'client_credentials',
          client_id: config.oauth.clientId,
          client_secret: config.oauth.clientSecret,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      );

      const data = response.data;
      
      return {
        accessToken: data.access_token,
        tokenType: data.token_type || 'Bearer',
        expiresIn: data.expires_in || 3600,
        expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
      };
    } catch (error) {
      logger.error('Failed to fetch OAuth token:', error);
      throw new Error('Failed to fetch OAuth token');
    }
  }

  /**
   * Verify if a token is valid (mock implementation)
   */
  async verifyToken(token: string): Promise<boolean> {
    // In a real implementation, this would verify with the OAuth provider
    // or validate a JWT signature
    
    // For mock: check if the token matches our cached token
    const cachedToken = await cacheService.get<OAuthToken>(TOKEN_CACHE_KEY);
    
    if (cachedToken && cachedToken.accessToken === token) {
      return cachedToken.expiresAt > Date.now();
    }

    // For demo purposes, accept any non-empty token that looks valid
    // In production, this would verify JWT signature or call OAuth introspection endpoint
    return token.length > 20;
  }

  /**
   * Invalidate cached token
   */
  async invalidateToken(): Promise<void> {
    await cacheService.del(TOKEN_CACHE_KEY);
    logger.info('OAuth token invalidated');
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export const authService = new AuthService();
