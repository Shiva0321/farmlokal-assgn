import mysql from 'mysql2/promise';
import { config } from './env';
import { logger } from '../utils/logger';

// Create connection pool with optimized settings for performance
const pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.name,
  waitForConnections: true,
  connectionLimit: config.db.connectionLimit,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  // Performance optimizations
  namedPlaceholders: false,
  decimalNumbers: true,
  supportBigNumbers: true,
  bigNumberStrings: false,
});

// Test connection on startup
export const initializeDatabase = async (): Promise<void> => {
  try {
    const connection = await pool.getConnection();
    logger.info('Database connection established successfully');
    connection.release();
  } catch (error) {
    logger.error('Failed to connect to database:', error);
    throw error;
  }
};

// Create tables if they don't exist
export const createTables = async (): Promise<void> => {
  const createProductsTable = `
    CREATE TABLE IF NOT EXISTS products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      description TEXT,
      price DECIMAL(10, 2) NOT NULL,
      category VARCHAR(100) NOT NULL,
      stock INT DEFAULT 0,
      image_url VARCHAR(500),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      
      -- Indexes for performance
      INDEX idx_category (category),
      INDEX idx_price (price),
      INDEX idx_created_at (created_at),
      INDEX idx_name (name(100)),
      INDEX idx_category_price (category, price),
      INDEX idx_price_id (price, id),
      INDEX idx_created_at_id (created_at, id),
      INDEX idx_name_id (name(100), id),
      FULLTEXT INDEX idx_fulltext_search (name, description)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `;

  const createWebhookEventsTable = `
    CREATE TABLE IF NOT EXISTS webhook_events (
      id INT AUTO_INCREMENT PRIMARY KEY,
      event_id VARCHAR(100) UNIQUE NOT NULL,
      event_type VARCHAR(100) NOT NULL,
      payload JSON,
      processed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_event_id (event_id),
      INDEX idx_event_type (event_type)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `;

  try {
    await pool.execute(createProductsTable);
    await pool.execute(createWebhookEventsTable);
    logger.info('Database tables created/verified successfully');
  } catch (error) {
    logger.error('Failed to create tables:', error);
    throw error;
  }
};

export { pool };
export default pool;
