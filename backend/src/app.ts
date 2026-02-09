import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { config } from './config/env';
import { initializeDatabase, createTables } from './config/database';
import { initializeRedis, closeRedis, isRedisAvailable } from './config/redis';
import { logger } from './utils/logger';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { requestLogger } from './middleware/request-logger';
import routes from './routes';

const app: Express = express();

// ==================== Middleware ====================
// Security headers
app.use(helmet());

// CORS configuration - always allow localhost for testing
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:7291',
  'http://127.0.0.1:3000',
  ...(process.env.ALLOWED_ORIGINS?.split(',').map(o => o.trim()).filter(Boolean) || []),
];

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// Compression for responses
app.use(compression());

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use(requestLogger);

// Trust proxy (for rate limiting behind reverse proxy)
app.set('trust proxy', 1);

// ==================== Routes ====================
app.use('/api', routes);

// Root endpoint
app.get('/', (_req, res) => {
  res.json({
    name: 'FarmLokal API',
    version: '1.0.0',
    description: 'High-performance backend for FarmLokal marketplace',
    endpoints: {
      health: '/api/health',
      metrics: '/api/metrics',
      products: '/api/products',
      auth: '/api/oauth/token',
      webhooks: '/api/webhooks/receive',
    },
  });
});

// ==================== Error Handling ====================
app.use(notFoundHandler);
app.use(errorHandler);

// ==================== Startup Validation ====================
const validateConnections = async (): Promise<void> => {
  const errors: string[] = [];

  // Validate Redis connection (optional)
  if (isRedisAvailable()) {
    try {
      const redis = (await import('./config/redis')).getRedisClient();
      await redis.ping();
      logger.info('✓ Redis connection validated');
    } catch (error) {
      logger.warn(`Redis validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      logger.warn('Continuing without Redis - using memory store for rate limiting');
    }
  } else {
    logger.warn('Redis not available - using memory store for rate limiting');
  }

  // Validate Database connection (required)
  try {
    const pool = (await import('./config/database')).pool;
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    logger.info('✓ Database connection validated');
  } catch (error) {
    errors.push(`Database connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  if (errors.length > 0) {
    logger.error('❌ Startup validation failed:');
    errors.forEach(error => logger.error(`  - ${error}`));
    throw new Error('Application startup validation failed. Please check your configuration.');
  }
};

// ==================== Server Startup ====================
const startServer = async (): Promise<void> => {
  try {
    // Initialize Redis (optional - continues without it if unavailable)
    logger.info('Initializing Redis connection...');
    await initializeRedis();

    // Initialize Database
    logger.info('Initializing database connection...');
    await initializeDatabase();
    
    // Create tables if they don't exist
    await createTables();

    // Validate all connections
    logger.info('Validating connections...');
    await validateConnections();

    // Start server
    app.listen(config.port, () => {
      logger.info(`🚀 Server is running on port ${config.port}`);
      logger.info(`📍 Environment: ${config.nodeEnv}`);
      logger.info(`📡 API available at http://localhost:${config.port}/api`);
      if (isRedisAvailable()) {
        logger.info('✓ Redis caching enabled');
      } else {
        logger.info('⚠ Redis unavailable - using memory store (may impact performance)');
      }
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// ==================== Graceful Shutdown ====================
const gracefulShutdown = async (signal: string): Promise<void> => {
  logger.info(`${signal} received, shutting down gracefully...`);
  
  try {
    await closeRedis();
    logger.info('Server shutdown complete');
    process.exit(0);
  } catch (error) {
    logger.error('Error during shutdown:', error);
    process.exit(1);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Start the server
startServer();

export default app;
