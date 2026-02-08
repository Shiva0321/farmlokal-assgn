import axios from 'axios';
import { config } from '../config/env';
import { cacheService } from '../utils/cache';
import { logger } from '../utils/logger';
import { OAuthToken } from '../types';

const TOKEN_CACHE_KEY = 'oauth:access_token';
const TOKEN_LOCK_KEY = 'oauth:token_lock';
const TOKEN_LOCK_TTL = 10;

class AuthService {
  private refreshPromise: Promise<OAuthToken> | null = null;

  async getAccessToken(): Promise<string> {
    const cachedToken = await cacheService.get<OAuthToken>(TOKEN_CACHE_KEY);
    
    if (cachedToken && cachedToken.expiresAt > Date.now() + 60000) {
      return cachedToken.accessToken;
    }

    return this.refreshTokenWithLock();
  }

  private async refreshTokenWithLock(): Promise<string> {
    if (this.refreshPromise) {
      const token = await this.refreshPromise;
      return token.accessToken;
    }

    const lockAcquired = await cacheService.setNX(TOKEN_LOCK_KEY, '1', TOKEN_LOCK_TTL);

    if (!lockAcquired) {
      await this.sleep(1000);
      return this.getAccessToken();
    }

    try {
      const cachedToken = await cacheService.get<OAuthToken>(TOKEN_CACHE_KEY);
      if (cachedToken && cachedToken.expiresAt > Date.now() + 60000) {
        return cachedToken.accessToken;
      }

      this.refreshPromise = this.fetchNewToken();
      const token = await this.refreshPromise;
      
      await cacheService.set(
        TOKEN_CACHE_KEY,
        token,
        token.expiresIn - 60
      );

      return token.accessToken;
    } finally {
      this.refreshPromise = null;
      await cacheService.del(TOKEN_LOCK_KEY);
    }
  }

  private async fetchNewToken(): Promise<OAuthToken> {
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
