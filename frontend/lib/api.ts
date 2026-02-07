import apiClient from './api-client';
import { 
  Product, 
  ProductFilters, 
  PaginationParams, 
  PaginatedResponse, 
  ApiResponse,
  HealthResponse,
  MetricsResponse,
  TokenResponse
} from './types';

// ==================== Product API ====================
export const productApi = {
  // Get products with filters and pagination
  getProducts: async (
    filters: ProductFilters = {},
    pagination: PaginationParams = {}
  ): Promise<PaginatedResponse<Product>> => {
    const params = new URLSearchParams();
    
    if (pagination.cursor) params.append('cursor', pagination.cursor);
    if (pagination.limit) params.append('limit', pagination.limit.toString());
    if (pagination.sortBy) params.append('sortBy', pagination.sortBy);
    if (pagination.sortOrder) params.append('sortOrder', pagination.sortOrder);
    if (filters.category) params.append('category', filters.category);
    if (filters.minPrice !== undefined) params.append('minPrice', filters.minPrice.toString());
    if (filters.maxPrice !== undefined) params.append('maxPrice', filters.maxPrice.toString());
    if (filters.search) params.append('search', filters.search);

    const response = await apiClient.get<PaginatedResponse<Product>>(`/products?${params.toString()}`);
    return response.data;
  },

  // Get single product by ID
  getProduct: async (id: number): Promise<ApiResponse<Product>> => {
    const response = await apiClient.get<ApiResponse<Product>>(`/products/${id}`);
    return response.data;
  },

  // Get all categories
  getCategories: async (): Promise<ApiResponse<string[]>> => {
    const response = await apiClient.get<ApiResponse<string[]>>('/products/categories');
    return response.data;
  },

  // Get product count
  getCount: async (): Promise<ApiResponse<{ count: number }>> => {
    const response = await apiClient.get<ApiResponse<{ count: number }>>('/products/count');
    return response.data;
  },
};

// ==================== Auth API ====================
export const authApi = {
  // Get OAuth token
  getToken: async (clientId: string, clientSecret: string): Promise<TokenResponse> => {
    const response = await apiClient.post<TokenResponse>('/oauth/token', {
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
    });
    return response.data;
  },

  // Revoke token
  revokeToken: async (token: string): Promise<void> => {
    await apiClient.post('/oauth/revoke', { token });
  },
};

// ==================== Health & Metrics API ====================
export const systemApi = {
  // Health check
  getHealth: async (): Promise<HealthResponse> => {
    const response = await apiClient.get<HealthResponse>('/health');
    return response.data;
  },

  // Get metrics
  getMetrics: async (): Promise<MetricsResponse> => {
    const response = await apiClient.get<MetricsResponse>('/metrics');
    return response.data;
  },
};

// ==================== Webhook API ====================
export const webhookApi = {
  // Get webhook status
  getStatus: async () => {
    const response = await apiClient.get('/webhooks/status');
    return response.data;
  },

  // Trigger mock webhook (for testing)
  triggerMock: async (eventType: string, payload: Record<string, unknown>) => {
    const response = await apiClient.post('/mock/webhook-trigger', {
      eventType,
      payload,
    });
    return response.data;
  },
};
