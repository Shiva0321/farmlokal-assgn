import { Request, Response } from 'express';
import { productService } from '../services/product.service';
import { asyncHandler, BadRequestError } from '../middleware/error-handler';
import { ProductFilters, PaginationParams } from '../types';

/**
 * GET /products
 * Get products with pagination, sorting, filtering, and search
 */
export const getProducts = asyncHandler(async (req: Request, res: Response) => {
  // Parse pagination params
  const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 20, 1), 100);
  const cursor = req.query.cursor as string | undefined;
  const sortBy = (req.query.sortBy as string) || 'createdAt';
  const sortOrder = (req.query.sortOrder as string) || 'desc';

  // Validate sortBy
  if (!['price', 'createdAt', 'name'].includes(sortBy)) {
    throw new BadRequestError('Invalid sortBy parameter. Must be: price, createdAt, or name');
  }

  // Validate sortOrder
  if (!['asc', 'desc'].includes(sortOrder)) {
    throw new BadRequestError('Invalid sortOrder parameter. Must be: asc or desc');
  }

  const pagination: PaginationParams = {
    cursor,
    limit,
    sortBy: sortBy as 'price' | 'createdAt' | 'name',
    sortOrder: sortOrder as 'asc' | 'desc',
  };

  // Parse filters
  const filters: ProductFilters = {};
  
  if (req.query.category) {
    filters.category = req.query.category as string;
  }
  
  if (req.query.minPrice) {
    const minPrice = parseFloat(req.query.minPrice as string);
    if (isNaN(minPrice) || minPrice < 0) {
      throw new BadRequestError('Invalid minPrice parameter');
    }
    filters.minPrice = minPrice;
  }
  
  if (req.query.maxPrice) {
    const maxPrice = parseFloat(req.query.maxPrice as string);
    if (isNaN(maxPrice) || maxPrice < 0) {
      throw new BadRequestError('Invalid maxPrice parameter');
    }
    filters.maxPrice = maxPrice;
  }
  
  if (req.query.search) {
    filters.search = req.query.search as string;
  }

  // Validate price range
  if (filters.minPrice !== undefined && filters.maxPrice !== undefined) {
    if (filters.minPrice > filters.maxPrice) {
      throw new BadRequestError('minPrice cannot be greater than maxPrice');
    }
  }

  const result = await productService.getProducts(filters, pagination);

  res.json({
    success: true,
    ...result,
  });
});

/**
 * GET /products/:id
 * Get a single product by ID
 */
export const getProductById = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string);
  
  if (isNaN(id) || id < 1) {
    throw new BadRequestError('Invalid product ID');
  }

  const product = await productService.getProductById(id);

  if (!product) {
    res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Product not found',
      },
    });
    return;
  }

  res.json({
    success: true,
    data: product,
  });
});

/**
 * GET /products/categories
 * Get all product categories
 */
export const getCategories = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await productService.getCategories();

  res.json({
    success: true,
    data: categories,
  });
});

/**
 * GET /products/count
 * Get total product count
 */
export const getProductCount = asyncHandler(async (_req: Request, res: Response) => {
  const count = await productService.getCount();

  res.json({
    success: true,
    data: { count },
  });
});

/**
 * POST /products/cache/invalidate
 * Manually invalidate product cache (admin only)
 */
export const invalidateCache = asyncHandler(async (_req: Request, res: Response) => {
  await productService.invalidateCache();

  res.json({
    success: true,
    message: 'Product cache invalidated',
  });
});
