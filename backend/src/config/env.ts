import dotenv from 'dotenv';
import path from 'path';

// Load environment variables (skip in production - Docker provides env vars)
if (process.env.NODE_ENV !== 'production') {
  dotenv.config({ path: path.join(__dirname, '../../.env') });
}

export const config = {
  // Server
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // MySQL Database
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    name: process.env.DB_NAME || 'farmlokal',
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '20', 10),
  },
  
  // Redis
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
  },
  
  // OAuth2
  oauth: {
    tokenUrl: process.env.OAUTH_TOKEN_URL || 'http://localhost:3001/oauth/token',
    clientId: process.env.OAUTH_CLIENT_ID || 'farmlokal-client',
    clientSecret: process.env.OAUTH_CLIENT_SECRET || 'farmlokal-secret',
  },
  
  // External APIs
  externalApi: {
    apiAUrl: process.env.EXTERNAL_API_A_URL || 'https://jsonplaceholder.typicode.com',
    apiBUrl: process.env.EXTERNAL_API_B_URL || 'http://localhost:3001/mock/api-b',
  },
  
  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },
  
  // Cache TTL (seconds)
  cache: {
    productsTtl: parseInt(process.env.CACHE_TTL_PRODUCTS || '300', 10),
    tokenTtl: parseInt(process.env.CACHE_TTL_TOKEN || '3500', 10),
  },
};

export default config;
