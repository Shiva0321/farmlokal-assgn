import { productRepository } from '../repositories/product.repository';
import { cacheService } from '../utils/cache';
import { config } from '../config/env';
import { logger } from '../utils/logger';
import { Product, ProductFilters, PaginationParams, PaginatedResponse } from '../types';

class ProductService {
  private readonly CACHE_PREFIX = 'products:';

  /**
   * Get products with caching, pagination, filters, and sorting
   */
  async getProducts(
    filters: ProductFilters,
    pagination: PaginationParams
  ): Promise<PaginatedResponse<Product>> {
    // Generate cache key based on filters and pagination
    const cacheKey = this.generateCacheKey(filters, pagination);
    
    // Try to get from cache
    const cached = await cacheService.get<PaginatedResponse<Product>>(cacheKey);
    if (cached) {
      logger.debug(`Cache hit for products: ${cacheKey}`);
      return cached;
    }

    logger.debug(`Cache miss for products: ${cacheKey}`);

    // Fetch from database
    const { products, total, hasMore } = await productRepository.findAll(filters, pagination);

    // Generate cursors for pagination
    let nextCursor: string | null = null;
    let prevCursor: string | null = null;

    if (products.length > 0 && hasMore) {
      const lastProduct = products[products.length - 1];
      const sortValue = this.getSortValue(lastProduct, pagination.sortBy);
      nextCursor = productRepository.encodeCursor(lastProduct.id, sortValue);
    }

    const response: PaginatedResponse<Product> = {
      data: products,
      pagination: {
        nextCursor,
        prevCursor,
        hasMore,
        total,
      },
    };

    // Cache the response
    await cacheService.set(cacheKey, response, config.cache.productsTtl);

    return response;
  }

  /**
   * Get a single product by ID
   */
  async getProductById(id: number): Promise<Product | null> {
    const cacheKey = `${this.CACHE_PREFIX}single:${id}`;
    
    // Try cache first
    const cached = await cacheService.get<Product>(cacheKey);
    if (cached) {
      return cached;
    }

    const product = await productRepository.findById(id);
    
    if (product) {
      await cacheService.set(cacheKey, product, config.cache.productsTtl);
    }

    return product;
  }

  /**
   * Get all categories
   */
  async getCategories(): Promise<string[]> {
    const cacheKey = `${this.CACHE_PREFIX}categories`;
    
    const cached = await cacheService.get<string[]>(cacheKey);
    if (cached) {
      return cached;
    }

    const categories = await productRepository.getCategories();
    await cacheService.set(cacheKey, categories, config.cache.productsTtl * 2);

    return categories;
  }

  /**
   * Invalidate product cache (called on data changes)
   */
  async invalidateCache(): Promise<void> {
    await cacheService.delPattern(`${this.CACHE_PREFIX}*`);
    logger.info('Product cache invalidated');
  }

  /**
   * Get product count
   */
  async getCount(): Promise<number> {
    const cacheKey = `${this.CACHE_PREFIX}count`;
    
    const cached = await cacheService.get<number>(cacheKey);
    if (cached) {
      return cached;
    }

    const count = await productRepository.count();
    await cacheService.set(cacheKey, count, config.cache.productsTtl * 2);

    return count;
  }

  /**
   * Generate cache key from filters and pagination
   */
  private generateCacheKey(filters: ProductFilters, pagination: PaginationParams): string {
    const parts = [
      this.CACHE_PREFIX,
      'list',
      `c:${pagination.cursor || 'null'}`,
      `l:${pagination.limit}`,
      `sb:${pagination.sortBy}`,
      `so:${pagination.sortOrder}`,
    ];

    if (filters.category) parts.push(`cat:${filters.category}`);
    if (filters.minPrice !== undefined) parts.push(`minP:${filters.minPrice}`);
    if (filters.maxPrice !== undefined) parts.push(`maxP:${filters.maxPrice}`);
    if (filters.search) parts.push(`s:${filters.search}`);

    return parts.join(':');
  }

  /**
   * Get sort value from product
   */
  private getSortValue(product: Product, sortBy: string): string | number {
    switch (sortBy) {
      case 'price':
        return product.price;
      case 'name':
        return product.name;
      case 'createdAt':
        return new Date(product.createdAt).toISOString();
      default:
        return product.id;
    }
  }
}

export const productService = new ProductService();
