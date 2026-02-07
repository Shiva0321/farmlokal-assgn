# Quick Setup Guide

Get FarmLokal project running in 5 minutes!

## 🚀 Option 1: Docker (Fastest)

**Time**: ~3-5 minutes  
**Requirements**: Docker Desktop only

```bash
# 1. Clone repository
git clone https://github.com/YOUR_USERNAME/farmlokal-assignment.git
cd farmlokal-assignment

# 2. Start all services
docker-compose up -d

# 3. Wait for services to initialize (~30 seconds)
docker-compose ps

# 4. Seed database with 100K products (~2-3 minutes)
docker-compose exec backend npm run seed:100k

# 5. Done! Access applications:
# Backend API: http://localhost:3001
# Frontend:    http://localhost:3000
# API Health:  http://localhost:3001/api/health
```

### Verify Setup

```bash
# Check health
curl http://localhost:3001/api/health

# Get products
curl http://localhost:3001/api/products?limit=10

# View logs
docker-compose logs -f backend
```

---

## 🛠️ Option 2: Local Development

**Time**: ~10-15 minutes  
**Requirements**: Node.js 20+, MySQL 8+, Redis 7+

### Step 1: Install Dependencies

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/farmlokal-assignment.git
cd farmlokal-assignment

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 2: Set Up Databases

**MySQL:**
```bash
# Start MySQL (Docker)
docker run -d \
  --name farmlokal-mysql \
  -p 3306:3306 \
  -e MYSQL_ROOT_PASSWORD=root_password \
  -e MYSQL_DATABASE=farmlokal_db \
  mysql:8.0

# OR install MySQL locally and run:
mysql -u root -p
CREATE DATABASE farmlokal_db;
```

**Redis:**
```bash
# Start Redis (Docker)
docker run -d \
  --name farmlokal-redis \
  -p 6379:6379 \
  redis:7-alpine

# OR install Redis locally and start:
redis-server
```

### Step 3: Configure Environment

**Backend:**
```bash
cd backend
cp .env.example .env

# Edit .env with your credentials:
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=root_password
# REDIS_HOST=localhost
```

**Frontend:**
```bash
cd frontend
cp .env.local.example .env.local

# Default values should work:
# NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Step 4: Start Services

```bash
# Terminal 1: Start backend
cd backend
npm run dev

# Terminal 2: Seed database
cd backend
npm run seed:100k

# Terminal 3: Start frontend
cd frontend
npm run dev
```

### Step 5: Access Applications

- **Backend API**: http://localhost:3001
- **Frontend**: http://localhost:3000
- **Health Check**: http://localhost:3001/api/health

---

## 🧪 Post-Setup Testing

### 1. Test API

```bash
# Health check
curl http://localhost:3001/api/health

# Get products
curl http://localhost:3001/api/products?limit=5

# Search products
curl "http://localhost:3001/api/products?search=milk"

# Get OAuth token
curl -X POST http://localhost:3001/api/oauth/token \
  -H "Content-Type: application/json" \
  -d '{
    "grant_type": "client_credentials",
    "client_id": "farmlokal-client",
    "client_secret": "farmlokal-secret"
  }'
```

### 2. Test Frontend

Open http://localhost:3000 in browser:
- ✅ Product listing loads
- ✅ Search works
- ✅ Filters work
- ✅ Pagination works
- ✅ Dashboard shows stats

### 3. Run Load Tests

```bash
# Docker
docker-compose exec backend npm run load-test

# Local
cd backend
npm run load-test
```

**Expected Output:**
```
Test: Product Listing - No Cache
  Latency:
    P95: 145ms ✓ (target: < 200ms)
    
Pass Rate: 6/6 (100%)
All tests passed! 🎉
```

### 4. Import Postman Collection

1. Open Postman
2. Import `backend/FarmLokal-API.postman_collection.json`
3. Run "Get Access Token" first
4. Test other endpoints

---

## 📊 Performance Testing

### Basic Test
```bash
# Test with 10 concurrent connections
autocannon -c 10 -d 10 http://localhost:3001/api/products?limit=20
```

### Advanced Test
```bash
# Full test suite
npm run load-test
```

### Expected Results
- **P50**: < 100ms
- **P95**: < 200ms ✅
- **P99**: < 500ms
- **Throughput**: 100+ req/sec

---

## 🐛 Common Issues

### Issue: Port 3001 already in use

```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :3001
kill -9 <PID>
```

### Issue: MySQL connection refused

```bash
# Check MySQL is running
docker ps | grep mysql

# Restart MySQL
docker restart farmlokal-mysql

# Check logs
docker logs farmlokal-mysql
```

### Issue: Redis connection error

```bash
# Check Redis is running
docker ps | grep redis

# Test Redis
redis-cli ping
# Should return: PONG

# Restart Redis
docker restart farmlokal-redis
```

### Issue: Database not seeded

```bash
# Check product count
curl http://localhost:3001/api/products/count

# If count is 0, seed again
docker-compose exec backend npm run seed:100k
```

### Issue: Frontend not loading

```bash
# Check backend is running
curl http://localhost:3001/api/health

# Check .env.local has correct API URL
cat frontend/.env.local
# NEXT_PUBLIC_API_URL should be http://localhost:3001

# Restart frontend
cd frontend
npm run dev
```

---

## 🔄 Reset Everything

### Docker Setup

```bash
# Stop and remove all containers
docker-compose down -v

# Rebuild and restart
docker-compose up -d --build

# Reseed database
docker-compose exec backend npm run seed:100k
```

### Local Setup

```bash
# Drop and recreate database
mysql -u root -p
DROP DATABASE farmlokal_db;
CREATE DATABASE farmlokal_db;
exit

# Clear Redis
redis-cli FLUSHALL

# Restart backend and reseed
cd backend
npm run dev
# In another terminal:
npm run seed:100k
```

---

## 📚 Next Steps

1. **Read Documentation**
   - [Root README](./README.md) - Project overview
   - [Backend README](./backend/README.md) - API details
   - [API Examples](./backend/API-EXAMPLES.md) - Usage guide
   - [Deployment Guide](./backend/DEPLOYMENT.md) - Deploy to cloud

2. **Test API**
   - Import Postman collection
   - Try different endpoints
   - Test filters and search

3. **Check Performance**
   - Run load tests
   - Monitor metrics endpoint
   - Check logs

4. **Deploy** (Optional)
   - Follow [DEPLOYMENT.md](./backend/DEPLOYMENT.md)
   - Deploy to Render, Railway, or AWS
   - Test production deployment

---

## 💡 Tips

- **Development**: Use `npm run dev` for hot reload
- **Production**: Use `docker-compose` for full stack
- **Debugging**: Check `backend/logs/` folder for detailed logs
- **Performance**: Monitor `/api/metrics` endpoint
- **Database**: Use adminer at http://localhost:8080 (if enabled in docker-compose)

---

## ✅ Setup Checklist

- [ ] Services running (MySQL, Redis, Backend, Frontend)
- [ ] Database seeded (100K products)
- [ ] API health check returns `{"status": "healthy"}`
- [ ] Products endpoint returns data
- [ ] Frontend loads at http://localhost:3000
- [ ] Postman collection imported
- [ ] Load tests passing (P95 < 200ms)

---

## 🎉 Success!

If all checklist items are ✅, you're ready to go!

**Quick Links:**
- Frontend: http://localhost:3000
- Backend: http://localhost:3001
- Health: http://localhost:3001/api/health
- Products: http://localhost:3001/api/products

**Need Help?**
- Check [README.md](./README.md) for detailed docs
- Review [API-EXAMPLES.md](./backend/API-EXAMPLES.md) for API usage
- See [DEPLOYMENT.md](./backend/DEPLOYMENT.md) for deployment

---

**Made with ❤️ for FarmLokal Assignment**
