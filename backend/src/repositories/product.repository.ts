import pool from '../config/database';
import { Product, ProductFilters, PaginationParams, CursorData } from '../types';
import { logger } from '../utils/logger';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

interface ProductRow extends RowDataPacket, Product {}
interface CountRow extends RowDataPacket {
  total: number;
}

class ProductRepository {
  private mapSortByToColumn(sortBy: string): string {
    const mapping: Record<string, string> = {
      'createdAt': 'created_at',
      'updatedAt': 'updated_at',
      'imageUrl': 'image_url',
      'price': 'price',
      'name': 'name',
      'category': 'category'
    };
    return mapping[sortBy] || sortBy;
  }

  async findAll(
    filters: ProductFilters,
    pagination: PaginationParams
  ): Promise<{ products: Product[]; total: number; hasMore: boolean }> {
    const { cursor, limit, sortBy, sortOrder } = pagination;
    const params: (string | number)[] = [];
    const dbSortColumn = this.mapSortByToColumn(sortBy);
    
    let whereClause = 'WHERE 1=1';
    
    if (filters.category) {
      whereClause += ' AND category = ?';
      params.push(filters.category);
    }
    
    if (filters.minPrice !== undefined) {
      whereClause += ' AND price >= ?';
      params.push(filters.minPrice);
    }
    
    if (filters.maxPrice !== undefined) {
      whereClause += ' AND price <= ?';
      params.push(filters.maxPrice);
    }
    
    if (filters.search) {
      whereClause += ' AND MATCH(name, description) AGAINST(? IN NATURAL LANGUAGE MODE)';
      params.push(filters.search);
    }

    if (cursor) {
      const cursorData = this.decodeCursor(cursor);
      if (cursorData) {
        const operator = sortOrder === 'asc' ? '>' : '<';
        whereClause += ` AND (${dbSortColumn} ${operator} ? OR (${dbSortColumn} = ? AND id ${operator} ?))`;
        params.push(cursorData.sortValue, cursorData.sortValue, cursorData.id);
      }
    }

    const orderDirection = sortOrder.toUpperCase();
    const orderClause = `ORDER BY ${dbSortColumn} ${orderDirection}, id ${orderDirection}`;

    const fetchLimit = limit + 1;

    const query = `
      SELECT id, name, description, price, category, stock, image_url as imageUrl, created_at as createdAt, updated_at as updatedAt
      FROM products
      ${whereClause}
      ${orderClause}
      LIMIT ?
    `;
    params.push(fetchLimit);

    const [rows] = await pool.query<ProductRow[]>(query, params);

    const countParams = params.slice(0, -1);
    const total = await this.getFilteredCount(whereClause, countParams);

    // Check if there are more results
    const hasMore = rows.length > limit;
    const products = hasMore ? rows.slice(0, limit) : rows;

    return { products, total, hasMore };
  }

  private async getFilteredCount(whereClause: string, params: (string | number)[]): Promise<number> {
    const countQuery = `SELECT COUNT(*) as total FROM products ${whereClause}`;
    const [countResult] = await pool.query<CountRow[]>(countQuery, params);
    return countResult[0].total;
  }

  async findById(id: number): Promise<Product | null> {
    const [rows] = await pool.query<ProductRow[]>(
      `SELECT id, name, description, price, category, stock, image_url as imageUrl, created_at as createdAt, updated_at as updatedAt
       FROM products WHERE id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  async getCategories(): Promise<string[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT DISTINCT category FROM products ORDER BY category'
    );
    return rows.map((row) => row.category);
  }

  async create(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO products (name, description, price, category, stock, image_url)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [product.name, product.description, product.price, product.category, product.stock, product.imageUrl]
    );
    return result.insertId;
  }

  async bulkCreate(products: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<number> {
    if (products.length === 0) return 0;

    const values = products.map((p) => [
      p.name,
      p.description,
      p.price,
      p.category,
      p.stock,
      p.imageUrl,
    ]);

    const placeholders = products.map(() => '(?, ?, ?, ?, ?, ?)').join(', ');
    const flatValues = values.flat();

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO products (name, description, price, category, stock, image_url) VALUES ${placeholders}`,
      flatValues
    );

    return result.affectedRows;
  }

  async count(): Promise<number> {
    const [rows] = await pool.query<CountRow[]>('SELECT COUNT(*) as total FROM products');
    return rows[0].total;
  }

  encodeCursor(id: number, sortValue: string | number): string {
    const cursorData: CursorData = { id, sortValue: String(sortValue) };
    return Buffer.from(JSON.stringify(cursorData)).toString('base64');
  }

  private decodeCursor(cursor: string): CursorData | null {
    try {
      const decoded = Buffer.from(cursor, 'base64').toString('utf-8');
      return JSON.parse(decoded) as CursorData;
    } catch {
      logger.warn(`Invalid cursor format: ${cursor}`);
      return null;
    }
  }

  async deleteAll(): Promise<void> {
    await pool.query('TRUNCATE TABLE products');
  }
}

export const productRepository = new ProductRepository();
