# FarmLokal Backend API

Production-ready backend API for FarmLokal marketplace built with Node.js, TypeScript, Express, MySQL, and Redis.

![Node.js](https://img.shields.io/badge/Node.js-20.x-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)
![Express](https://img.shields.io/badge/Express-5.2-lightgrey)
![MySQL](https://img.shields.io/badge/MySQL-8.0-blue)
![Redis](https://img.shields.io/badge/Redis-7-red)

## 🎯 Assignment Overview

This backend API implements the following requirements for FarmLokal job assignment:

- ✅ **OAuth2 Authentication** with token caching and distributed locks
- ✅ **External API Integration** with circuit breaker and retry mechanisms
- ✅ **Webhook Handling** with idempotency guarantees
- ✅ **High-Performance Product API** handling 1M+ products
- ✅ **P95 < 200ms** response time target
- ✅ **Redis Caching** for performance optimization
- ✅ **Rate Limiting** to prevent abuse
- ✅ **Cursor-based Pagination** for efficient data retrieval
- ✅ **Full-text Search** capabilities
- ✅ **Production-ready** Docker setup

---

## 📋 Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Database Schema](#-database-schema)
- [API Documentation](#-api-documentation)
- [Performance](#-performance)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Monitoring](#-monitoring)

---

## 🚀 Features

### Core Features

1. **OAuth2 Client Credentials Flow**
   - Token generation and refresh
   - Redis-backed token caching (58 mins TTL)
   - Distributed locks to prevent concurrent token fetches
   - Token introspection and revocation

2. **External API Integration**
   - Circuit breaker pattern (CLOSED → OPEN → HALF_OPEN)
   - Exponential backoff retry (3 attempts: 1s → 2s → 4s)
   - Configurable timeouts
   - Automatic token refresh on 401

3. **Webhook Endpoint**
   - Idempotency using unique event_id
   - MySQL transaction-based processing
   - Event type validation
   - Comprehensive error handling

4. **Product API**
   - Cursor-based pagination (supports 1M+ products)
   - Multi-field sorting (price, name, createdAt)
   - Category filtering
   - Price range filtering
   - Full-text search (MySQL FULLTEXT index)
   - Redis caching (5 min TTL)

5. **Performance Optimizations**
   - MySQL composite indexes for fast queries
   - Connection pooling (20 connections)
   - Response compression (gzip)
   - Request deduplication
   - Efficient cursor encoding

6. **Security & Reliability**
   - Rate limiting (Redis-backed sliding window)
   - Helmet.js security headers
   - CORS configuration
   - Centralized error handling
   - Request logging with Winston
   - Graceful shutdown

---

## 🏗️ Architecture

### High-Level Architecture

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────┐
│     Express.js API Server           │
│  ┌────────────┐  ┌────────────┐    │
│  │Rate Limiter│  │  Auth MW   │    │
│  └────────────┘  └────────────┘    │
│  ┌─────────────────────────────┐   │
│  │     Controllers             │   │
│  └─────────────────────────────┘   │
│  ┌─────────────────────────────┐   │
│  │     Services Layer          │   │
│  │  - Product Service          │   │
│  │  - Auth Service             │   │
│  │  - External API Service     │   │
│  └─────────────────────────────┘   │
│  ┌─────────────────────────────┐   │
│  │     Repository Layer        │   │
│  └─────────────────────────────┘   │
└──────────┬──────────┬───────────────┘
           │          │
      ┌────▼────┐  ┌──▼────┐
      │  MySQL  │  │ Redis │
      │ Database│  │ Cache │
      └─────────┘  └───────┘
```

### Data Flow

1. **Request** → Rate Limiter → Auth Middleware → Controller
2. **Controller** → Service Layer (check cache)
3. **Service** → Repository (if cache miss)
4. **Repository** → MySQL (execute query)
5. **Response** ← Cache result → Client

### Caching Strategy

- **OAuth Tokens**: 58 minutes TTL (slightly less than 1 hour token expiry)
- **Product List**: 5 minutes TTL (per unique query)
- **Single Product**: 5 minutes TTL (per product ID)
- **Rate Limit Counters**: 1 minute sliding window

### Circuit Breaker States

```
          ┌─────────┐
   ┌─────►│ CLOSED  │◄────┐
   │      └────┬────┘     │
   │           │          │
   │    Failure threshold │
   │           │          │
   │      ┌────▼────┐     │
   │      │  OPEN   │     │
   │      └────┬────┘     │
   │           │          │
Success    Timeout        │
   │           │          │
   │   ┌───────▼──────┐   │
   └───┤  HALF_OPEN   ├───┘
       └──────────────┘
```

---

## 🛠️ Tech Stack

### Backend Framework
- **Node.js** 20.x - JavaScript runtime
- **TypeScript** 5.9 - Type-safe development
- **Express** 5.2 - Web framework

### Database & Caching
- **MySQL** 8.0 - Relational database with FULLTEXT search
- **Redis** 7 - In-memory data store for caching

### Key Libraries
- **axios** - HTTP client for external APIs
- **mysql2** - MySQL client with connection pooling
- **redis** - Official Redis client
- **winston** - Logging framework
- **helmet** - Security headers
- **express-rate-limit** - Rate limiting
- **compression** - Response compression
- **dotenv** - Environment variable management

### Development Tools
- **ts-node-dev** - Development server with hot reload
- **autocannon** - Load testing tool

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts          # MySQL connection pool
│   │   ├── redis.ts             # Redis client
│   │   └── env.ts               # Environment variables
│   ├── controllers/
│   │   ├── product.controller.ts
│   │   ├── auth.controller.ts
│   │   └── webhook.controller.ts
│   ├── services/
│   │   ├── product.service.ts    # Business logic + caching
│   │   ├── auth.service.ts       # OAuth2 with token cache
│   │   └── external-api.service.ts # Circuit breaker + retry
│   ├── repositories/
│   │   └── product.repository.ts  # Database queries
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── rate-limiter.ts       # Redis-backed rate limiting
│   │   ├── error-handler.ts
│   │   └── request-logger.ts
│   ├── routes/
│   │   └── index.ts              # Route definitions
│   ├── utils/
│   │   ├── cache.ts              # Cache helper
│   │   ├── circuit-breaker.ts    # Circuit breaker implementation
│   │   ├── retry.ts              # Retry with backoff
│   │   └── logger.ts             # Winston logger
│   ├── types/
│   │   └── index.ts              # TypeScript interfaces
│   └── app.ts                    # Express app entry point
├── scripts/
│   ├── seed-products.ts          # Database seeding
│   └── load-test.js              # Performance testing
├── Dockerfile
├── docker-compose.yml
├── package.json
├── tsconfig.json
├── .env.example
├── README.md                      # This file
├── DEPLOYMENT.md                  # Deployment guide
├── API-EXAMPLES.md                # API usage examples
└── FarmLokal-API.postman_collection.json
```

---

## 📦 Installation

### Prerequisites

- Node.js 20.x or higher
- MySQL 8.0 or higher
- Redis 7 or higher
- npm or yarn

### Local Setup (Docker - Recommended)

```bash
# 1. Clone repository
git clone <your-repo-url>
cd farmlokal-assignment/backend

# 2. Copy environment file
cp .env.example .env

# 3. Start services with Docker Compose
docker-compose up -d

# 4. Wait for services to start (check health)
docker-compose ps

# 5. Seed database
docker-compose exec backend npm run seed:100k

# 6. API is ready at http://localhost:3001
```

### Local Setup (Without Docker)

```bash
# 1. Install dependencies
npm install

# 2. Set up MySQL database
mysql -u root -p
CREATE DATABASE farmlokal_db;

# 3. Set up Redis (or use Docker)
docker run -d -p 6379:6379 redis:7-alpine

# 4. Configure environment
cp .env.example .env
# Edit .env with your MySQL and Redis credentials

# 5. Start development server
npm run dev

# 6. In another terminal, seed database
npm run seed:100k
```

---

## ⚙️ Configuration

### Environment Variables

Create `.env` file in `backend/` directory:

```env
# Server
NODE_ENV=development
PORT=3001
ALLOWED_ORIGINS=http://localhost:3000

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=farmlokal_db
DB_CONNECTION_LIMIT=20

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# OAuth2 (for external API)
OAUTH2_TOKEN_URL=https://example.com/oauth/token
OAUTH2_CLIENT_ID=your_client_id
OAUTH2_CLIENT_SECRET=your_client_secret

# External API
EXTERNAL_API_URL=https://api.example.com
EXTERNAL_API_TIMEOUT=10000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
```

### Docker Compose Configuration

The `docker-compose.yml` file sets up 4 services:
- **backend** - Node.js API server
- **mysql** - MySQL 8.0 database
- **redis** - Redis 7 cache
- **frontend** - Next.js frontend (optional)

Modify `docker-compose.yml` for custom ports, volumes, or resource limits.

---

## 🗄️ Database Schema

### Products Table

```sql
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  category VARCHAR(100) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  imageUrl TEXT,
  farmerId INT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  -- Indexes for performance
  INDEX idx_category_price (category, price),
  INDEX idx_price_id (price, id),
  INDEX idx_created_id (createdAt, id),
  INDEX idx_name_id (name, id),
  FULLTEXT INDEX idx_name_fulltext (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### Webhook Events Table

```sql
CREATE TABLE webhook_events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id VARCHAR(255) UNIQUE NOT NULL,
  event_type VARCHAR(100) NOT NULL,
  payload JSON,
  processed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_event_type (event_type),
  INDEX idx_processed_at (processed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### Performance Indexes

| Index | Purpose | Query Optimization |
|-------|---------|-------------------|
| `idx_category_price` | Filter by category + price range | O(log n) lookup |
| `idx_price_id` | Sort by price with cursor pagination | Efficient cursor jumps |
| `idx_created_id` | Sort by date with cursor pagination | Recent products first |
| `idx_name_id` | Sort by name alphabetically | Product directory |
| `idx_name_fulltext` | Full-text search on product names | MATCH AGAINST queries |

---

## 📚 API Documentation

### Base URL

```
Local: http://localhost:3001/api
Production: https://your-domain.com/api
```

### Endpoints Overview

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/health` | GET | Health check | No |
| `/metrics` | GET | System metrics | No |
| `/oauth/token` | POST | Get access token | No |
| `/oauth/token/info` | GET | Token introspection | Yes |
| `/products` | GET | List products | No |
| `/products/:id` | GET | Get single product | No |
| `/products/categories` | GET | Get all categories | No |
| `/products/count` | GET | Get total product count | No |
| `/webhooks/receive` | POST | Receive webhook event | No |

### Quick Examples

**Get Products:**
```bash
curl "http://localhost:3001/api/products?limit=20&category=Fresh%20Vegetables"
```

**Get OAuth Token:**
```bash
curl -X POST http://localhost:3001/api/oauth/token \
  -H "Content-Type: application/json" \
  -d '{"grant_type": "client_credentials", "client_id": "farmlokal-client", "client_secret": "farmlokal-secret"}'
```

**Full-text Search:**
```bash
curl "http://localhost:3001/api/products?search=organic+milk&limit=10"
```

For comprehensive API documentation, see **[API-EXAMPLES.md](./API-EXAMPLES.md)**

### Postman Collection

Import `FarmLokal-API.postman_collection.json` into Postman for interactive API testing.

---

## ⚡ Performance

### Performance Targets

- ✅ **P95 < 200ms** for product listing API
- ✅ **1M+ products** supported
- ✅ **100 req/sec** sustained throughput
- ✅ **300MB RAM** memory footprint

### Optimization Techniques

1. **Database**
   - Composite indexes for common queries
   - Connection pooling (20 connections)
   - Query result caching in Redis

2. **Caching**
   - Redis for hot data (5 min TTL)
   - Distributed locks for cache stampede prevention
   - Cache key namespacing

3. **API Design**
   - Cursor-based pagination (O(1) vs O(n))
   - Response compression (gzip)
   - Efficient JSON serialization

4. **Infrastructure**
   - Node.js cluster mode (multi-core)
   - Docker resource limits
   - Horizontal scaling ready

### Load Testing

Run performance tests with autocannon:

```bash
# Install autocannon
npm install -g autocannon

# Install it locally
npm install

# Run load tests
npm run load-test
```

**Expected Results:**

```
Test: Product Listing - No Cache
  Latency:
    Mean:   85ms
    P95:    145ms ✓
    P99:    180ms
  
Test: Product Listing - With Filters
  Latency:
    Mean:   70ms
    P95:    120ms ✓
    P99:    150ms
```

---

## 🧪 Testing

### Manual Testing

```bash
# 1. Health check
curl http://localhost:3001/api/health

# 2. Get products
curl http://localhost:3001/api/products?limit=10

# 3. Search products
curl "http://localhost:3001/api/products?search=milk"

# 4. Test webhook
curl -X POST http://localhost:3001/api/webhooks/receive \
  -H "Content-Type: application/json" \
  -d '{"event_id": "test-123", "event_type": "product.updated", "timestamp": 1705330800, "payload": {}}'
```

### Load Testing

```bash
# Test basic listing
npm run load-test

# Custom test with autocannon
autocannon -c 50 -d 30 http://localhost:3001/api/products?limit=20
```

**Interpreting Results:**
- **P50 (Median)**: Should be < 100ms
- **P95**: Target is < 200ms ✅
- **P99**: Should be < 500ms
- **Errors**: Should be 0

---

## 🚀 Deployment

### Docker Deployment

```bash
# Build images
docker-compose build

# Start all services
docker-compose up -d

# Check logs
docker-compose logs -f backend

# Scale backend
docker-compose up -d --scale backend=3
```

### Cloud Deployment

Detailed deployment guides for popular platforms:

- **Render.com** - [Step-by-step guide](./DEPLOYMENT.md#rendercom-deployment)
- **Railway** - [Quick setup](./DEPLOYMENT.md#railway-deployment)
- **AWS ECS** - [Production setup](./DEPLOYMENT.md#aws-deployment)
- **Digital Ocean** - [App Platform](./DEPLOYMENT.md#digital-ocean-deployment)

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for complete deployment instructions.

---

## 📊 Monitoring

### Health Check

```bash
curl http://localhost:3001/api/health
```

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 3600.5,
  "services": {
    "database": "connected",
    "redis": "connected"
  }
}
```

### System Metrics

```bash
curl http://localhost:3001/api/metrics
```

**Response includes:**
- Server uptime and memory usage
- Database connection pool status
- Redis memory and client count
- API request statistics

### Logging

Logs are written to:
- **Console** (development)
- **File** `logs/error.log` (errors only)
- **File** `logs/combined.log` (all logs)

**Log Levels:**
- `error` - Application errors
- `warn` - Warnings (circuit open, cache miss)
- `info` - Important events (startup, shutdown)
- `http` - HTTP requests
- `debug` - Debug information

---

## 🔒 Security

### Implemented Security Measures

1. **Helmet.js** - Security headers (XSS, clickjacking, etc.)
2. **CORS** - Configured allowed origins
3. **Rate Limiting** - Prevents abuse (100 req/min per IP)
4. **Input Validation** - Query parameter sanitization
5. **SQL Injection Prevention** - Parameterized queries
6. **Error Handling** - No sensitive data in error responses
7. **Environment Variables** - Secrets not in code

### Security Checklist

- [x] HTTPS enforced in production
- [x] Environment secrets properly managed
- [x] Database uses non-root user
- [x] Redis has password authentication
- [x] Rate limiting enabled
- [x] CORS properly configured
- [x] Security headers via Helmet
- [x] Logs don't contain sensitive data

---

## 📝 Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Compile TypeScript to JavaScript |
| `npm start` | Start production server |
| `npm run seed` | Seed 10,000 products |
| `npm run seed:100k` | Seed 100,000 products |
| `npm run seed:1m` | Seed 1,000,000 products |
| `npm run load-test` | Run performance tests |

---

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Find process using port 3001
lsof -i :3001  # macOS/Linux
netstat -ano | findstr :3001  # Windows

# Kill process
kill -9 <PID>
```

### MySQL Connection Refused

```bash
# Check MySQL is running
docker-compose ps mysql

# Check MySQL logs
docker-compose logs mysql

# Verify credentials in .env
```

### Redis Connection Error

```bash
# Check Redis is running
docker-compose ps redis

# Test Redis connection
redis-cli -h localhost -p 6379 ping
```

### Slow Query Performance

```bash
# Check if database is seeded
curl http://localhost:3001/api/products/count

# Verify indexes exist
mysql -u root -p farmlokal_db -e "SHOW INDEX FROM products"

# Clear Redis cache
docker-compose exec redis redis-cli FLUSHDB
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/my-feature`
5. Submit a pull request

---

## 📄 License

This project is part of FarmLokal job assignment.

---

## 📞 Support

For questions or issues:
- Review [API-EXAMPLES.md](./API-EXAMPLES.md) for usage examples
- Check [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment help
- Open an issue in the repository

---

## 🎉 Acknowledgments

Built with ❤️ for FarmLokal assignment.

**Technologies:**
- Node.js & Express - Server framework
- TypeScript - Type safety
- MySQL - Database
- Redis - Caching
- Docker - Containerization

---

## 📈 Roadmap

Potential future enhancements:
- [ ] GraphQL API
- [ ] WebSocket support for real-time updates
- [ ] Advanced analytics endpoints
- [ ] Multi-region deployment
- [ ] Elasticsearch for advanced search
- [ ] API versioning
- [ ] OpenAPI/Swagger documentation

---

**Made with 🚀 by Shubham Gupta**
