// ==================== Product Types ====================
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  imageUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
}

export interface PaginationParams {
  cursor?: string;
  limit: number;
  sortBy: 'price' | 'createdAt' | 'name';
  sortOrder: 'asc' | 'desc';
}

export interface CursorData {
  id: number;
  sortValue: string | number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    nextCursor: string | null;
    prevCursor: string | null;
    hasMore: boolean;
    total: number;
  };
}

// ==================== OAuth Types ====================
export interface OAuthToken {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  expiresAt: number;
}

export interface OAuthTokenRequest {
  grantType: string;
  clientId: string;
  clientSecret: string;
}

// ==================== External API Types ====================
export interface ExternalApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface WebhookEvent {
  eventId: string;
  eventType: string;
  timestamp: number;
  payload: Record<string, unknown>;
}

export interface WebhookRegistration {
  callbackUrl: string;
  events: string[];
}

// ==================== Error Types ====================
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

// ==================== Circuit Breaker Types ====================
export type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export interface CircuitBreakerOptions {
  failureThreshold: number;
  resetTimeout: number;
  halfOpenRequests: number;
}

// ==================== Cache Types ====================
export interface CacheOptions {
  ttl: number;
  prefix: string;
}

// ==================== Rate Limit Types ====================
export interface RateLimitInfo {
  limit: number;
  remaining: number;
  resetTime: number;
}

// ==================== Request Extensions ====================
declare global {
  namespace Express {
    interface Request {
      userId?: string;
      requestId?: string;
    }
  }
}
