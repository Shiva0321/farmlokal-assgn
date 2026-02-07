import { Router } from 'express';
import * as productController from '../controllers/product.controller';
import * as authController from '../controllers/auth.controller';
import * as webhookController from '../controllers/webhook.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { apiRateLimiter, authRateLimiter, heavyRateLimiter } from '../middleware/rate-limiter';
import { externalApiService } from '../services/external-api.service';
import { asyncHandler } from '../middleware/error-handler';
import { Request, Response } from 'express';

const router = Router();

// ==================== Health Check ====================
router.get('/health', (_req: Request, res: Response) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

// ==================== Metrics Endpoint ====================
router.get('/metrics', asyncHandler(async (_req: Request, res: Response) => {
  const circuitStatus = externalApiService.getCircuitBreakerStatus();
  
  res.json({
    success: true,
    data: {
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      circuitBreakers: circuitStatus,
      timestamp: new Date().toISOString(),
    },
  });
}));

// ==================== OAuth2 Routes ====================
router.post('/oauth/token', authRateLimiter, authController.getToken);
router.post('/oauth/revoke', authController.revokeToken);
router.get('/oauth/token/info', authController.getTokenInfo);

// ==================== Product Routes (Performance Critical) ====================
router.get('/products', apiRateLimiter, productController.getProducts);
router.get('/products/categories', apiRateLimiter, productController.getCategories);
router.get('/products/count', apiRateLimiter, productController.getProductCount);
router.get('/products/:id', apiRateLimiter, productController.getProductById);

// Admin routes (protected)
router.post('/products/cache/invalidate', authMiddleware, productController.invalidateCache);

// ==================== Webhook Routes ====================
router.post('/webhooks/receive', webhookController.receiveWebhook);
router.post('/webhooks/register', authMiddleware, webhookController.registerWebhook);
router.get('/webhooks/status', webhookController.getWebhookStatus);

// ==================== External API Routes ====================
router.get('/external/products', authMiddleware, heavyRateLimiter, asyncHandler(async (_req: Request, res: Response) => {
  const products = await externalApiService.getExternalProducts();
  res.json({
    success: true,
    data: products,
  });
}));

// ==================== Mock Routes (for testing) ====================
router.post('/mock/api-b/webhooks/register', webhookController.mockRegisterWebhook);
router.post('/mock/webhook-trigger', webhookController.triggerMockWebhook);

export default router;
