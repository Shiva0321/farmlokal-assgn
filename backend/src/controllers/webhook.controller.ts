import { Request, Response } from 'express';
import { asyncHandler, BadRequestError } from '../middleware/error-handler';
import { externalApiService } from '../services/external-api.service';
import { WebhookEvent } from '../types';
import { logger } from '../utils/logger';
import crypto from 'crypto';

// Webhook secret for signature validation (in production, store securely)
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || 'webhook-secret-key';

/**
 * POST /webhooks/receive
 * Receive webhook events from external API B
 */
export const receiveWebhook = asyncHandler(async (req: Request, res: Response) => {
  // Validate webhook signature (optional but recommended)
  const signature = req.headers['x-webhook-signature'] as string;
  
  if (signature && !validateSignature(req.body, signature)) {
    logger.warn('Invalid webhook signature received');
    res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_SIGNATURE',
        message: 'Invalid webhook signature',
      },
    });
    return;
  }

  // Parse event
  const { event_id, event_type, timestamp, payload } = req.body;

  if (!event_id || !event_type) {
    throw new BadRequestError('Missing event_id or event_type');
  }

  const event: WebhookEvent = {
    eventId: event_id,
    eventType: event_type,
    timestamp: timestamp || Date.now(),
    payload: payload || {},
  };

  // Process event with idempotency handling
  const result = await externalApiService.processWebhookEvent(event);

  // Return success immediately (ack the webhook)
  res.status(200).json({
    success: true,
    received: true,
    processed: result.processed,
    duplicate: result.duplicate,
    eventId: event_id,
  });
});

/**
 * POST /webhooks/register
 * Register a callback URL with external API B
 */
export const registerWebhook = asyncHandler(async (req: Request, res: Response) => {
  const { callbackUrl, events } = req.body;

  if (!callbackUrl) {
    throw new BadRequestError('Missing callbackUrl');
  }

  if (!events || !Array.isArray(events) || events.length === 0) {
    throw new BadRequestError('Missing or invalid events array');
  }

  // Validate URL format
  try {
    new URL(callbackUrl);
  } catch {
    throw new BadRequestError('Invalid callbackUrl format');
  }

  const result = await externalApiService.registerWebhook(callbackUrl, events);

  res.json({
    success: true,
    data: result,
  });
});

/**
 * GET /webhooks/status
 * Get webhook processing status
 */
export const getWebhookStatus = asyncHandler(async (_req: Request, res: Response) => {
  const circuitStatus = externalApiService.getCircuitBreakerStatus();

  res.json({
    success: true,
    data: {
      circuitBreakers: circuitStatus,
      healthy: circuitStatus.apiA.state === 'CLOSED' && circuitStatus.apiB.state === 'CLOSED',
    },
  });
});

/**
 * POST /mock/api-b/webhooks/register
 * Mock endpoint for webhook registration (simulates external API B)
 */
export const mockRegisterWebhook = asyncHandler(async (req: Request, res: Response) => {
  const { callback_url, events } = req.body;

  logger.info(`Mock: Webhook registration received for ${callback_url}`);
  logger.info(`Mock: Events: ${events?.join(', ')}`);

  // Simulate some processing time
  await new Promise((resolve) => setTimeout(resolve, 100));

  res.json({
    success: true,
    registration_id: `reg_${Date.now()}`,
    callback_url,
    events,
  });
});

/**
 * POST /mock/webhook-trigger
 * Trigger a mock webhook event (for testing)
 */
export const triggerMockWebhook = asyncHandler(async (req: Request, res: Response) => {
  const { eventType, payload } = req.body;

  const event: WebhookEvent = {
    eventId: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    eventType: eventType || 'product.updated',
    timestamp: Date.now(),
    payload: payload || { productId: 1, action: 'update' },
  };

  // Process the event
  const result = await externalApiService.processWebhookEvent(event);

  res.json({
    success: true,
    data: {
      event,
      result,
    },
  });
});

/**
 * Validate webhook signature
 */
function validateSignature(payload: unknown, signature: string): boolean {
  try {
    const expectedSignature = crypto
      .createHmac('sha256', WEBHOOK_SECRET)
      .update(JSON.stringify(payload))
      .digest('hex');
    
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  } catch {
    return false;
  }
}
