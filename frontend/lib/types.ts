// ==================== Product Types ====================
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
}

export interface PaginationParams {
  cursor?: string;
  limit?: number;
  sortBy?: 'price' | 'createdAt' | 'name';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    nextCursor: string | null;
    prevCursor: string | null;
    hasMore: boolean;
    total: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

// ==================== Health & Metrics Types ====================
export interface HealthResponse {
  success: boolean;
  status: string;
  timestamp: string;
}

export interface MetricsResponse {
  success: boolean;
  data: {
    uptime: number;
    memory: {
      heapUsed: number;
      heapTotal: number;
      rss: number;
    };
    circuitBreakers: {
      apiA: CircuitBreakerStats;
      apiB: CircuitBreakerStats;
    };
    timestamp: string;
  };
}

export interface CircuitBreakerStats {
  state: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  failures: number;
  successes: number;
  lastFailureTime: number | null;
  nextAttempt: number;
}

// ==================== OAuth Types ====================
export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}
