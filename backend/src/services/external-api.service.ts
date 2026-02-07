import axios, { AxiosError } from 'axios';
import { config } from '../config/env';
import { authService } from './auth.service';
import { retryWithExponentialBackoff, withTimeout } from '../utils/retry';
import { 
  externalApiACircuitBreaker, 
  externalApiBCircuitBreaker,
  CircuitBreakerState
} from '../utils/circuit-breaker';
import { cacheService } from '../utils/cache';
import { logger } from '../utils/logger';
import { WebhookEvent } from '../types';
import pool from '../config/database';

// Request deduplication map
const pendingRequests = new Map<string, Promise<unknown>>();

class ExternalApiService {
  /**
   * API A - Synchronous call with retry and circuit breaker
   */
  async fetchFromApiA<T>(endpoint: string): Promise<T> {
    const cacheKey = `api-a:${endpoint}`;
    
    // Check cache first
    const cached = await cacheService.get<T>(cacheKey);
    if (cached) {
      logger.debug(`Cache hit for API A: ${endpoint}`);
      return cached;
    }

    // Request deduplication
    if (pendingRequests.has(cacheKey)) {
      logger.debug(`Deduplicating request for API A: ${endpoint}`);
      return pendingRequests.get(cacheKey) as Promise<T>;
    }

    const requestPromise = this.executeApiARequest<T>(endpoint, cacheKey);
    pendingRequests.set(cacheKey, requestPromise);

    try {
      return await requestPromise;
    } finally {
      pendingRequests.delete(cacheKey);
    }
  }

  private async executeApiARequest<T>(endpoint: string, cacheKey: string): Promise<T> {
    return externalApiACircuitBreaker.execute(async () => {
      return retryWithExponentialBackoff(
        async () => {
          const token = await authService.getAccessToken();
          
          const response = await withTimeout(
            axios.get<T>(`${config.externalApi.apiAUrl}${endpoint}`, {
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
            }),
            5000,
            'API A request'
          );

          // Cache successful response
          await cacheService.set(cacheKey, response.data, 300);
          
          return response.data;
        },
        {
          maxRetries: 3,
          baseDelayMs: 1000,
          maxDelayMs: 5000,
          timeout: 10000,
        },
        `API A ${endpoint}`
      );
    });
  }

  /**
   * API B - Register callback URL for webhook
   */
  async registerWebhook(callbackUrl: string, events: string[]): Promise<{ success: boolean; registrationId: string }> {
    return externalApiBCircuitBreaker.execute(async () => {
      return retryWithExponentialBackoff(
        async () => {
          const token = await authService.getAccessToken();
          
          const response = await axios.post(
            `${config.externalApi.apiBUrl}/webhooks/register`,
            {
              callback_url: callbackUrl,
              events,
            },
            {
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              timeout: 10000,
            }
          );

          return {
            success: true,
            registrationId: response.data.registration_id || 'mock-reg-id',
          };
        },
        { maxRetries: 2 },
        'Webhook registration'
      );
    });
  }

  /**
   * Process incoming webhook event with idempotency
   */
  async processWebhookEvent(event: WebhookEvent): Promise<{ processed: boolean; duplicate: boolean }> {
    const eventId = event.eventId;

    // Check if event was already processed (idempotency)
    const [existing] = await pool.execute<any>(
      'SELECT id FROM webhook_events WHERE event_id = ?',
      [eventId]
    );

    if (existing.length > 0) {
      logger.info(`Duplicate webhook event detected: ${eventId}`);
      return { processed: false, duplicate: true };
    }

    // Process the event (in a transaction for safety)
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Insert event record for idempotency
      await connection.execute(
        'INSERT INTO webhook_events (event_id, event_type, payload) VALUES (?, ?, ?)',
        [eventId, event.eventType, JSON.stringify(event.payload)]
      );

      // Process based on event type
      await this.handleEventByType(event);

      await connection.commit();
      logger.info(`Successfully processed webhook event: ${eventId}`);
      
      return { processed: true, duplicate: false };
    } catch (error) {
      await connection.rollback();
      
      // Check if it's a duplicate key error (race condition)
      if ((error as any).code === 'ER_DUP_ENTRY') {
        return { processed: false, duplicate: true };
      }
      
      throw error;
    } finally {
      connection.release();
    }
  }

  private async handleEventByType(event: WebhookEvent): Promise<void> {
    switch (event.eventType) {
      case 'product.updated':
        // Invalidate product cache
        await cacheService.delPattern('products:*');
        logger.info('Product cache invalidated due to webhook event');
        break;
      case 'order.created':
        // Handle order creation
        logger.info(`Order created: ${JSON.stringify(event.payload)}`);
        break;
      case 'inventory.updated':
        // Handle inventory update
        await cacheService.delPattern('products:*');
        logger.info('Inventory updated, cache invalidated');
        break;
      default:
        logger.warn(`Unknown webhook event type: ${event.eventType}`);
    }
  }

  /**
   * Get products from external API (mock data wrapper)
   */
  async getExternalProducts(): Promise<unknown[]> {
    return this.fetchFromApiA('/posts?_limit=10');
  }

  /**
   * Get circuit breaker status for monitoring
   */
  getCircuitBreakerStatus(): { apiA: CircuitBreakerState; apiB: CircuitBreakerState } {
    return {
      apiA: externalApiACircuitBreaker.getStats(),
      apiB: externalApiBCircuitBreaker.getStats(),
    };
  }
}

export const externalApiService = new ExternalApiService();
