# FarmLokal Backend - Render.com Deployment Guide

Complete guide for deploying the FarmLokal backend API to Render.com with PostgreSQL/MySQL database.

## Prerequisites

- [Render.com account](https://render.com/) (free tier available)
- GitHub repository with your code
- Database service (either use Render's managed database or external service)

---

## Deployment Steps

### 1. Prepare Your Repository

Ensure these files are in your `backend/` directory:
- `package.json` with build and start scripts
- `Dockerfile` (optional, but recommended)
- `.env` file (DO NOT commit - for local reference only)

### 2. Create Web Service on Render

1. **Go to Render Dashboard**  
   Visit [https://dashboard.render.com/](https://dashboard.render.com/)

2. **Click "New +" → "Web Service"**

3. **Connect Your Repository**
   - Connect your GitHub/GitLab account
   - Select your `farmlokal-assignment` repository
   
4. **Configure Service Settings**
   ```
   Name: farmlokal-backend
   Region: Choose closest to your users
   Branch: main
   Root Directory: backend
   Runtime: Node
   Build Command: npm install && npm run build
   Start Command: npm start
   Instance Type: Free (or Starter for better performance)
   ```

### 3. Set Up Database

#### Option A: Render Managed PostgreSQL (Recommended)

1. **Create PostgreSQL Database**
   - In Render Dashboard: New + → PostgreSQL
   - Name: `farmlokal-db`
   - Database: `farmlokal`
   - User: `farmlokal_user`
   - Region: Same as your web service
   - Plan: Free tier or Starter ($7/month)

2. **Get Connection Details**
   - After creation, go to database → Info
   - Copy the **Internal Database URL** (faster, private network)
   - Format: `postgresql://user:password@host:5432/database`

#### Option B: External MySQL (e.g., PlanetScale, Railway)

- Use your existing MySQL connection string
- Format: `mysql://user:password@host:3306/database`

### 4. Configure Environment Variables

In your Render web service settings, go to **Environment** tab and add:

#### Required Variables

```bash
# Node Environment
NODE_ENV=production
PORT=10000

# Database (MySQL Example)
DB_HOST=your-mysql-host.com
DB_PORT=3306
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=farmlokal
DB_SSL=true

# Redis (OPTIONAL - see section below)
REDIS_HOST=your-redis-host.com
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password

# JWT Secret (generate a strong random string)
JWT_SECRET=your-super-secret-jwt-key-here-use-openssl-rand

# OAuth2 (for external API integration)
OAUTH_CLIENT_ID=your_client_id
OAUTH_CLIENT_SECRET=your_client_secret
OAUTH_TOKEN_URL=https://api.example.com/oauth/token

# External API
EXTERNAL_API_URL=https://api.example.com
EXTERNAL_API_TIMEOUT=5000

# CORS (your frontend URL)
ALLOWED_ORIGINS=https://your-frontend.onrender.com,https://yourdomain.com

# Rate Limiting (adjust based on your needs)
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
```

#### Generate Secure JWT Secret

```bash
# On your local terminal, run:
openssl rand -base64 32

# Use the output as your JWT_SECRET
```

### 5. Redis Setup (Optional but Recommended)

Redis is used for:
- Rate limiting (stores request counts)
- OAuth token caching (reduces external API calls)
- Product list caching (improves performance)

**The application now works WITHOUT Redis** (falls back to in-memory storage), but for production, Redis is recommended.

#### Option A: Render Managed Redis ($7/month)
1. Dashboard → New + → Redis
2. Name: `farmlokal-redis`
3. Copy the **Internal Redis URL**
4. Add to environment variables:
   ```
   REDIS_HOST=your-redis.render.com
   REDIS_PORT=6379
   REDIS_PASSWORD=your_password
   ```

#### Option B: Upstash Redis (Free Tier Available)
1. Go to [https://upstash.com/](https://upstash.com/)
2. Create database → Copy connection details
3. Add to Render environment variables

#### Option C: No Redis (Development/Testing Only)
- Simply don't set `REDIS_HOST` and `REDIS_PORT`
- App will use in-memory rate limiting
- **Warning**: In-memory rate limiting is not effective across multiple instances

### 6. Database Migration

After deployment, you need to create tables and seed data:

#### Via Render Shell

1. In your web service page, go to **Shell** tab
2. Run these commands:
   ```bash
   # Navigate to app directory
   cd /app
   
   # Run migrations (creates tables)
   npm run migrate
   
   # Seed data (100K products)
   npm run seed:100k
   ```

#### Via One-Time Job (Alternative)

Create a one-time job to seed database:
1. Render Dashboard → New + → Background Worker
2. Use same environment variables
3. Command: `npm run migrate && npm run seed:100k`
4. Delete after completion

### 7. Health Check Configuration

Render automatically monitors your service. Configure health checks:

1. Go to Settings → Health Check
2. Set Health Check Path: `/api/health`
3. Expected Status: `200`

### 8. Custom Domain (Optional)

1. Go to Settings → Custom Domain
2. Add your domain: `api.yourdomain.com`
3. Update your DNS with Render's CNAME records
4. Add domain to `ALLOWED_ORIGINS` environment variable

---

## Verification & Testing

### 1. Check Deployment Logs

- Go to Logs tab in your service
- Look for:
  ```
  ✓ Database connection validated
  ✓ Redis connection validated (or warning if not configured)
  🚀 Server is running on port 10000
  ```

### 2. Test API Endpoints

```bash
# Health check
curl https://your-service.onrender.com/api/health

# Get products
curl https://your-service.onrender.com/api/products

# Get product count
curl https://your-service.onrender.com/api/products/count
```

Expected responses:
```json
// Health
{"status":"ok","timestamp":"2026-02-08T..."}

// Products
{"success":true,"data":[...],"pagination":{...}}

// Count
{"count":100000}
```

---

## Troubleshooting

### Issue: "Database connection failed"

**Solution:**
1. Verify `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` are correct
2. Check if database allows connections from Render IPs
3. For managed services, use **Internal Connection String**
4. Ensure `DB_SSL=true` for production databases

### Issue: "Redis max retries reached" (Now Fixed)

**Solution:**
- This is now a **warning**, not an error
- App continues without Redis using memory store
- For better performance, add Redis (see section 5)

### Issue: "Rate limiter IPv6 error" (Fixed)

**Solution:**
- Already fixed in code using proper IP handling
- No action needed

### Issue: Port binding errors

**Solution:**
- Render automatically sets `PORT` environment variable
- Ensure your app uses: `process.env.PORT || 3000`
- Already configured in the provided code

### Issue: Build fails

**Solution:**
1. Check build logs in Render dashboard
2. Verify `package.json` has correct scripts:
   ```json
   {
     "scripts": {
       "build": "tsc",
       "start": "node dist/app.js",
       "migrate": "node dist/scripts/migrate.js",
       "seed:100k": "node dist/scripts/seed-products.js"
     }
   }
   ```
3. Ensure TypeScript builds without errors

### Issue: App crashes on startup

**Solution:**
1. Check logs for specific error
2. Verify all required environment variables are set
3. Check database connection string format
4. Ensure database tables exist (run migrations)

---

## Performance Optimization

### 1. Enable Redis
- Reduces database load
- Improves response times
- Essential for rate limiting across instances

### 2. Database Indexing
Already implemented in schema:
```sql
INDEX idx_category (category)
INDEX idx_created_at (created_at)
INDEX idx_name (name)
```

### 3. Connection Pooling
Configured in `database.ts`:
```typescript
connectionLimit: 10  // Adjust based on plan
```

### 4. Monitor Performance
- Use Render Metrics tab
- Check P95 response times
- Monitor memory/CPU usage

---

## Scaling Considerations

### Free Tier Limitations
- 750 hours/month (sleeps after 15 min inactivity)
- Spins down when not in use (cold start ~30s)
- Limited memory/CPU

### Paid Tier Benefits ($7-25/month)
- Always-on instances
- More memory/CPU
- Multiple instances (horizontal scaling)
- Better database performance

### Horizontal Scaling
To run multiple instances:
1. Upgrade to Starter plan or higher
2. Go to Settings → Scaling
3. Increase instance count
4. **Requires Redis** for shared rate limiting

---

## Security Best Practices

### 1. Environment Variables
- ✅ Never commit `.env` to Git
- ✅ Use Render's encrypted environment variables
- ✅ Rotate secrets regularly (JWT, OAuth)

### 2. Database Security
- ✅ Use SSL/TLS connections (`DB_SSL=true`)
- ✅ Strong passwords (20+ characters)
- ✅ Limit database user permissions

### 3. API Security
- ✅ CORS configured (only allow your frontend)
- ✅ Rate limiting enabled
- ✅ Helmet.js for security headers
- ✅ Input validation on all endpoints

---

## Cost Estimates (as of 2026)

| Service | Free Tier | Paid Tier |
|---------|-----------|-----------|
| Web Service | ✅ 750 hrs/month | $7+/month |
| PostgreSQL | ✅ 90 days free | $7+/month |
| Redis | ❌ No free tier | $7+/month |
| **Total** | **$0** (with limitations) | **$14-21/month** |

**Recommendation for Production:**
- Start with free tier for testing
- Upgrade to paid ($14/month) for:
  - Always-on service
  - Better performance
  - Redis caching
  - Production reliability

---

## Alternative Deployment Platforms

If Render doesn't fit your needs:

| Platform | Database | Redis | Free Tier |
|----------|----------|-------|-----------|
| **Railway** | ✅ PostgreSQL/MySQL | ✅ | $5 credit/month |
| **Fly.io** | ✅ PostgreSQL | ✅ | 3 VMs free |
| **Heroku** | ✅ PostgreSQL | ⚠️ Via addon | Eco $5/month |
| **DigitalOcean** | ✅ Managed DB | ✅ | $4/month droplet |

---

## Next Steps

After successful deployment:

1. ✅ Update frontend `NEXT_PUBLIC_API_URL` to your Render URL
2. ✅ Test all API endpoints
3. ✅ Monitor logs for errors
4. ✅ Set up database backups (Render provides automatic backups)
5. ✅ Configure custom domain
6. ✅ Set up monitoring/alerts

---

## Support & Resources

- [Render Documentation](https://render.com/docs)
- [Render Community Forum](https://community.render.com/)
- [Project GitHub Issues](https://github.com/Shiva0321/farmlokal-assignment/issues)

**Need help?** Check the logs first, then refer to the Troubleshooting section above.
