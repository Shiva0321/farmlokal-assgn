import { Request, Response } from 'express';
import { asyncHandler, BadRequestError } from '../middleware/error-handler';
import { authService } from '../services/auth.service';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';

// Mock OAuth tokens storage (in production, use proper token management)
const issuedTokens = new Map<string, { expiresAt: number; clientId: string }>();

/**
 * POST /oauth/token
 * Mock OAuth2 token endpoint (Client Credentials flow)
 */
export const getToken = asyncHandler(async (req: Request, res: Response) => {
  const { grant_type, client_id, client_secret } = req.body;

  // Validate grant type
  if (grant_type !== 'client_credentials') {
    throw new BadRequestError('Unsupported grant_type. Use "client_credentials"');
  }

  // Validate client credentials (mock validation)
  if (!client_id || !client_secret) {
    throw new BadRequestError('Missing client_id or client_secret');
  }

  // Mock validation - in production, verify against stored credentials
  const validClients: Record<string, string> = {
    'farmlokal-client': 'farmlokal-secret',
    'test-client': 'test-secret',
  };

  if (validClients[client_id] !== client_secret) {
    logger.warn(`Invalid client credentials for client_id: ${client_id}`);
    res.status(401).json({
      error: 'invalid_client',
      error_description: 'Invalid client credentials',
    });
    return;
  }

  // Generate access token
  const accessToken = `fl_${uuidv4().replace(/-/g, '')}`;
  const expiresIn = 3600; // 1 hour
  const expiresAt = Date.now() + expiresIn * 1000;

  // Store token for verification
  issuedTokens.set(accessToken, { expiresAt, clientId: client_id });

  // Clean up expired tokens periodically
  cleanupExpiredTokens();

  logger.info(`Token issued for client: ${client_id}`);

  res.json({
    access_token: accessToken,
    token_type: 'Bearer',
    expires_in: expiresIn,
  });
});

/**
 * POST /oauth/revoke
 * Revoke an access token
 */
export const revokeToken = asyncHandler(async (req: Request, res: Response) => {
  const { token } = req.body;

  if (!token) {
    throw new BadRequestError('Missing token');
  }

  // Remove from local storage
  issuedTokens.delete(token);
  
  // Invalidate in auth service
  await authService.invalidateToken();

  logger.info('Token revoked');

  res.json({
    success: true,
    message: 'Token revoked successfully',
  });
});

/**
 * GET /oauth/token/info
 * Get current token info (for testing)
 */
export const getTokenInfo = asyncHandler(async (req: Request, res: Response) => {
  try {
    const token = await authService.getAccessToken();
    
    res.json({
      success: true,
      data: {
        hasToken: !!token,
        tokenPreview: token ? `${token.substring(0, 10)}...` : null,
      },
    });
  } catch (error) {
    res.json({
      success: true,
      data: {
        hasToken: false,
        tokenPreview: null,
      },
    });
  }
});

/**
 * Verify if a token is valid (used by auth middleware)
 */
export const verifyLocalToken = (token: string): boolean => {
  const tokenData = issuedTokens.get(token);
  if (!tokenData) return false;
  
  if (tokenData.expiresAt < Date.now()) {
    issuedTokens.delete(token);
    return false;
  }
  
  return true;
};

/**
 * Cleanup expired tokens
 */
const cleanupExpiredTokens = (): void => {
  const now = Date.now();
  for (const [token, data] of issuedTokens.entries()) {
    if (data.expiresAt < now) {
      issuedTokens.delete(token);
    }
  }
};

// Run cleanup every 5 minutes
setInterval(cleanupExpiredTokens, 5 * 60 * 1000);
