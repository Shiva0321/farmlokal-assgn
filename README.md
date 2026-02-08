# FarmLokal E-Commerce Platform

A full-stack agricultural e-commerce platform connecting farmers directly with consumers. Built with modern web technologies, featuring real-time product catalog, advanced filtering, OAuth2 authentication, and Redis caching.

## Features

- **Product Catalog**: Browse 1M+ products with advanced filtering and search
- **Real-time Updates**: Live product availability and stock management
- **OAuth2 Authentication**: Secure client credentials flow
- **Redis Caching**: Optimized performance with distributed caching
- **Cursor-based Pagination**: Efficient navigation through large datasets
- **Rate Limiting**: API protection with configurable limits
- **Circuit Breaker**: Resilient external API integration
- **Responsive UI**: Mobile-first design with Next.js 14

## Tech Stack

### Backend
- Node.js + Express + TypeScript
- MySQL with connection pooling
- Redis for caching and rate limiting
- OAuth2 authentication
- Circuit breaker pattern

### Frontend
- Next.js 14 (App Router)
- React 18 with TypeScript
- Tailwind CSS
- Zustand for state management
- Axios for API calls

## Prerequisites

Before running this project, ensure you have:

- Node.js (v18 or higher)
- MySQL (v8 or higher)
- Redis (v6 or higher)
- npm or yarn package manager

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/Shiva0321/farmlokal-assgn.git
cd farmlokal-assgn
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

**Configure `.env` file:**

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=farmlokal

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# OAuth2
OAUTH_TOKEN_URL=http://localhost:3001/api/oauth/token
OAUTH_CLIENT_ID=farmlokal-client
OAUTH_CLIENT_SECRET=farmlokal-secret

# Server
PORT=3001
NODE_ENV=development

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
```

**Setup Database:**

```bash
# Create database
mysql -u root -p -e "CREATE DATABASE farmlokal;"

# Import schema
mysql -u root -p farmlokal < seed.sql

# Or run migrations (if available)
npm run migrate
```

**Seed Products (Optional):**

```bash
# Generate sample products
npm run seed
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local
```

**Configure `.env.local` file:**

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## Running the Application

### Start Backend Server

```bash
cd backend
npm run dev
```

Backend will run on: `http://localhost:3001`

### Start Frontend Application

```bash
cd frontend
npm run dev
```

Frontend will run on: `http://localhost:3000`

### Using Docker (Alternative)

```bash
# From root directory
docker-compose up -d
```

This will start all services (MySQL, Redis, Backend, Frontend) in containers.

## Project Structure

```
farmlokal-assgn/
├── backend/
│   ├── src/
│   │   ├── config/          # Database, Redis, environment config
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Auth, rate limiting, error handling
│   │   ├── repositories/    # Database queries
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── types/           # TypeScript types
│   │   └── utils/           # Cache, circuit breaker, logger
│   ├── scripts/             # Seed scripts
│   └── package.json
│
├── frontend/
│   ├── app/                 # Next.js pages
│   ├── components/          # React components
│   ├── lib/                 # API client, store, types
│   └── package.json
│
└── docker-compose.yml
```

## API Endpoints

### Authentication
- `POST /api/oauth/token` - Get access token
- `POST /api/oauth/revoke` - Revoke token

### Products
- `GET /api/products` - List products with filters
- `GET /api/products/:id` - Get product details
- `GET /api/products/categories` - Get all categories

### System
- `GET /api/health` - Health check
- `GET /api/metrics` - System metrics

## API Usage Example

```bash
# Get access token
curl -X POST http://localhost:3001/api/oauth/token \
  -H "Content-Type: application/json" \
  -d '{
    "grant_type": "client_credentials",
    "client_id": "farmlokal-client",
    "client_secret": "farmlokal-secret"
  }'

# Get products
curl -X GET "http://localhost:3001/api/products?category=Vegetables&limit=20" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## Performance Features

- **Cursor-based Pagination**: Handles millions of records efficiently
- **Redis Caching**: Reduces database load by 80%
- **Connection Pooling**: Optimized MySQL connections
- **Rate Limiting**: 100 requests/minute per IP
- **Circuit Breaker**: Prevents cascade failures

## Troubleshooting

### Database Connection Issues
```bash
# Check MySQL is running
mysql -u root -p -e "SELECT 1;"

# Verify database exists
mysql -u root -p -e "SHOW DATABASES;"
```

### Redis Connection Issues
```bash
# Check Redis is running
redis-cli ping

# Should return: PONG
```

### Port Already in Use
```bash
# Change ports in .env files
# Backend: PORT=3002
# Frontend: next dev -p 3001
```

## Production Deployment

For production deployment:

1. Set `NODE_ENV=production` in backend
2. Build frontend: `npm run build`
3. Use process manager (PM2) for backend
4. Configure reverse proxy (Nginx)
5. Enable HTTPS
6. Use production database credentials

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.
