import { productRepository } from '../repositories/product.repository';
import { cacheService } from '../utils/cache';
import { config } from '../config/env';
import { logger } from '../utils/logger';
import { Product, ProductFilters, PaginationParams, PaginatedResponse } from '../types';

class ProductService {
  private readonly CACHE_PREFIX = 'products:';

  async getProducts(
    filters: ProductFilters,
    pagination: PaginationParams
  ): Promise<PaginatedResponse<Product>> {
    const cacheKey = this.generateCacheKey(filters, pagination);
    
    const cached = await cacheService.get<PaginatedResponse<Product>>(cacheKey);
    if (cached) return cached;

    const { products, total, hasMore } = await productRepository.findAll(filters, pagination);

    let nextCursor: string | null = null;
    let prevCursor: string | null = null;

    if (products.length > 0 && hasMore) {
      const lastProduct = products[products.length - 1];
      const sortValue = this.getSortValue(lastProduct, pagination.sortBy);
      nextCursor = productRepository.encodeCursor(lastProduct.id, sortValue);
    }

    const response: PaginatedResponse<Product> = {
      data: products,
      pagination: { nextCursor, prevCursor, hasMore, total },
    };

    await cacheService.set(cacheKey, response, config.cache.productsTtl);

    return response;
  }

  async getProductById(id: number): Promise<Product | null> {
    const cacheKey = `${this.CACHE_PREFIX}single:${id}`;
    
    const cached = await cacheService.get<Product>(cacheKey);
    if (cached) return cached;

    const product = await productRepository.findById(id);
    
    if (product) {
      await cacheService.set(cacheKey, product, config.cache.productsTtl);
    }

    return product;
  }

  async getCategories(): Promise<string[]> {
    const cacheKey = `${this.CACHE_PREFIX}categories`;
    
    const cached = await cacheService.get<string[]>(cacheKey);
    if (cached) return cached;

    const categories = await productRepository.getCategories();
    await cacheService.set(cacheKey, categories, config.cache.productsTtl * 2);

    return categories;
  }

  async invalidateCache(): Promise<void> {
    await cacheService.delPattern(`${this.CACHE_PREFIX}*`);
  }

  async getCount(): Promise<number> {
    const cacheKey = `${this.CACHE_PREFIX}count`;
    
    const cached = await cacheService.get<number>(cacheKey);
    if (cached) return cached;

    const count = await productRepository.count();
    await cacheService.set(cacheKey, count, config.cache.productsTtl * 2);

    return count;
  }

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

  private getSortValue(product: Product, sortBy: string): string | number {
    switch (sortBy) {
      case 'price':
        return product.price;
      case 'name':
        return product.name;
      case 'createdAt': {
        // Format as MySQL DATETIME to avoid timezone conversion issues
        // mysql2 returns Date in local TZ; toISOString() shifts to UTC which breaks cursor comparison
        const d = new Date(product.createdAt);
        const pad = (n: number) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
      }
      default:
        return product.id;
    }
  }
}

export const productService = new ProductService();
