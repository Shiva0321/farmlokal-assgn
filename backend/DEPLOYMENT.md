# Deployment Guide - FarmLokal API

Complete guide for deploying FarmLokal backend to various cloud platforms.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Configuration](#environment-configuration)
3. [Render.com Deployment](#rendercom-deployment)
4. [Railway Deployment](#railway-deployment)
5. [AWS Deployment](#aws-deployment)
6. [Digital Ocean Deployment](#digital-ocean-deployment)
7. [Post-Deployment Verification](#post-deployment-verification)

---

## Prerequisites

- Git repository with your code
- Redis instance (or managed Redis service)
- MySQL 8.0+ instance (or managed MySQL service)
- Environment variables ready

---

## Environment Configuration

Create a `.env` file with the following variables:

```env
# Server Configuration
NODE_ENV=production
PORT=3001
ALLOWED_ORIGINS=https://your-frontend.com,https://www.your-frontend.com

# Database Configuration
DB_HOST=your-mysql-host.com
DB_PORT=3306
DB_USER=your_username
DB_PASSWORD=your_secure_password
DB_NAME=farmlokal_db
DB_CONNECTION_LIMIT=20

# Redis Configuration
REDIS_HOST=your-redis-host.com
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password

# OAuth2 Configuration (for testing external API)
OAUTH2_TOKEN_URL=https://api-provider.com/oauth/token
OAUTH2_CLIENT_ID=your_client_id
OAUTH2_CLIENT_SECRET=your_client_secret

# External API Configuration
EXTERNAL_API_URL=https://api-provider.com
EXTERNAL_API_TIMEOUT=10000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
```

---

## Render.com Deployment

### Step 1: Prepare Your Repository

Ensure your code is pushed to GitHub/GitLab.

### Step 2: Create Redis Instance

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **New** → **Redis**
3. Configure:
   - **Name**: `farmlokal-redis`
   - **Region**: Choose closest to your users
   - **Plan**: At least **Starter** ($10/month) for production
4. Note the **Internal Redis URL** and **External Redis URL**

### Step 3: Create MySQL Database

**Option A: Use Render Managed PostgreSQL (if MySQL not needed specifically)**

1. Click **New** → **PostgreSQL**
2. Configure and note connection details
3. Update your code to use PostgreSQL adapter

**Option B: Use External MySQL (Recommended)**

Use services like:
- **PlanetScale** (free tier available)
- **Railway** (MySQL support)
- **AWS RDS** for MySQL
- **DigitalOcean Managed MySQL**

For **PlanetScale**:

1. Sign up at [planetscale.com](https://planetscale.com)
2. Create new database: `farmlokal-db`
3. Click **Connect** → **Node.js**
4. Copy connection details:
   ```
   Host: aws.connect.psdb.cloud
   Username: xxxxxxxxxx
   Password: pscale_pw_xxxxxxxxxx
   ```

### Step 4: Create Web Service

1. Click **New** → **Web Service**
2. Connect your repository
3. Configure:
   - **Name**: `farmlokal-api`
   - **Region**: Same as Redis
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Plan**: At least **Starter** ($7/month)

### Step 5: Configure Environment Variables

In the **Environment** tab, add all variables from `.env`:

```
NODE_ENV=production
PORT=3001
ALLOWED_ORIGINS=https://your-frontend.render.com

# Use Render internal URLs for Redis
REDIS_HOST=<from Render Redis internal connection>
REDIS_PORT=6379
REDIS_PASSWORD=<from Render Redis>

# Use PlanetScale or your MySQL provider details
DB_HOST=aws.connect.psdb.cloud
DB_PORT=3306
DB_USER=<your planetscale username>
DB_PASSWORD=<your planetscale password>
DB_NAME=farmlokal-db
DB_CONNECTION_LIMIT=20

OAUTH2_TOKEN_URL=https://api-provider.com/oauth/token
OAUTH2_CLIENT_ID=your_client_id
OAUTH2_CLIENT_SECRET=your_client_secret
EXTERNAL_API_URL=https://api-provider.com
EXTERNAL_API_TIMEOUT=10000
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
```

### Step 6: Deploy

1. Click **Create Web Service**
2. Wait for build to complete (~3-5 minutes)
3. Your API will be available at: `https://farmlokal-api.onrender.com`

### Step 7: Seed Database

Use Render Shell or run locally against production DB:

```bash
# Using Render Shell
npm run seed:100k

# Or locally with production DB connection string
DB_HOST=your-prod-host npm run seed:100k
```

---

## Railway Deployment

Railway provides both MySQL and Redis out of the box!

### Step 1: Create New Project

1. Go to [railway.app](https://railway.app)
2. Click **New Project** → **Deploy from GitHub repo**
3. Select your repository

### Step 2: Add MySQL

1. Click **New** → **Database** → **MySQL**
2. Railway automatically creates MySQL instance
3. Note the connection details in **Variables** tab

### Step 3: Add Redis

1. Click **New** → **Database** → **Redis**
2. Railway automatically creates Redis instance
3. Note the connection details

### Step 4: Configure Your Service

1. Go to your backend service
2. Update **Settings**:
   - **Root Directory**: `/backend`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`

### Step 5: Add Environment Variables

Railway auto-injects database URLs as environment variables:
- `MYSQL_URL` (format: `mysql://user:pass@host:port/db`)
- `REDIS_URL` (format: `redis://default:pass@host:port`)

Add custom variables:

```
NODE_ENV=production
PORT=3001
ALLOWED_ORIGINS=${{RAILWAY_STATIC_URL}}

# Parse MYSQL_URL (or set manually)
DB_HOST=${{MYSQLHOST}}
DB_PORT=${{MYSQLPORT}}
DB_USER=${{MYSQLUSER}}
DB_PASSWORD=${{MYSQLPASSWORD}}
DB_NAME=${{MYSQLDATABASE}}
DB_CONNECTION_LIMIT=20

# Parse REDIS_URL (or set manually)
REDIS_HOST=${{REDISHOST}}
REDIS_PORT=${{REDISPORT}}
REDIS_PASSWORD=${{REDISPASSWORD}}

OAUTH2_TOKEN_URL=https://api-provider.com/oauth/token
OAUTH2_CLIENT_ID=your_client_id
OAUTH2_CLIENT_SECRET=your_client_secret
EXTERNAL_API_URL=https://api-provider.com
EXTERNAL_API_TIMEOUT=10000
```

### Step 6: Deploy

Railway automatically deploys on push to main branch.

---

## AWS Deployment

### Architecture

- **AWS ECS Fargate** or **EC2** for backend
- **AWS RDS MySQL** for database
- **AWS ElastiCache Redis** for caching
- **Application Load Balancer** for traffic distribution

### Step 1: Create RDS MySQL Instance

```bash
aws rds create-db-instance \
  --db-instance-identifier farmlokal-db \
  --db-instance-class db.t3.micro \
  --engine mysql \
  --engine-version 8.0.35 \
  --master-username admin \
  --master-user-password your_secure_password \
  --allocated-storage 20 \
  --vpc-security-group-ids sg-xxxxxxxx \
  --db-subnet-group-name your-subnet-group \
  --publicly-accessible
```

### Step 2: Create ElastiCache Redis

```bash
aws elasticache create-cache-cluster \
  --cache-cluster-id farmlokal-redis \
  --cache-node-type cache.t3.micro \
  --engine redis \
  --num-cache-nodes 1 \
  --security-group-ids sg-xxxxxxxx
```

### Step 3: Build and Push Docker Image

```bash
# Build image
cd backend
docker build -t farmlokal-api .

# Tag for ECR
docker tag farmlokal-api:latest <account-id>.dkr.ecr.<region>.amazonaws.com/farmlokal-api:latest

# Login to ECR
aws ecr get-login-password --region <region> | docker login --username AWS --password-stdin <account-id>.dkr.ecr.<region>.amazonaws.com

# Push to ECR
docker push <account-id>.dkr.ecr.<region>.amazonaws.com/farmlokal-api:latest
```

### Step 4: Create ECS Task Definition

Create `task-definition.json`:

```json
{
  "family": "farmlokal-api",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "containerDefinitions": [
    {
      "name": "farmlokal-api",
      "image": "<account-id>.dkr.ecr.<region>.amazonaws.com/farmlokal-api:latest",
      "portMappings": [
        {
          "containerPort": 3001,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {"name": "NODE_ENV", "value": "production"},
        {"name": "PORT", "value": "3001"},
        {"name": "DB_HOST", "value": "<rds-endpoint>"},
        {"name": "DB_PORT", "value": "3306"},
        {"name": "DB_USER", "value": "admin"},
        {"name": "DB_PASSWORD", "value": "<password>"},
        {"name": "DB_NAME", "value": "farmlokal_db"},
        {"name": "REDIS_HOST", "value": "<elasticache-endpoint>"},
        {"name": "REDIS_PORT", "value": "6379"}
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/farmlokal-api",
          "awslogs-region": "<region>",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

Register task:

```bash
aws ecs register-task-definition --cli-input-json file://task-definition.json
```

### Step 5: Create ECS Service

```bash
aws ecs create-service \
  --cluster default \
  --service-name farmlokal-api \
  --task-definition farmlokal-api \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxxxx],securityGroups=[sg-xxxxx],assignPublicIp=ENABLED}" \
  --load-balancers "targetGroupArn=arn:aws:elasticloadbalancing:...,containerName=farmlokal-api,containerPort=3001"
```

---

## Digital Ocean Deployment

### Step 1: Create Managed Database (MySQL)

```bash
doctl databases create farmlokal-db \
  --engine mysql \
  --version 8 \
  --region nyc3 \
  --size db-s-1vcpu-1gb
```

### Step 2: Create Managed Redis

```bash
doctl databases create farmlokal-redis \
  --engine redis \
  --version 7 \
  --region nyc3 \
  --size db-s-1vcpu-1gb
```

### Step 3: Deploy as App

Create `app.yaml`:

```yaml
name: farmlokal-api
region: nyc
services:
  - name: api
    source_dir: backend
    environment_slug: node-js
    instance_count: 2
    instance_size_slug: basic-xxs
    build_command: npm install && npm run build
    run_command: npm start
    envs:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: "3001"
      - key: DB_HOST
        value: ${farmlokal-db.HOSTNAME}
      - key: DB_PORT
        value: ${farmlokal-db.PORT}
      - key: DB_USER
        value: ${farmlokal-db.USERNAME}
      - key: DB_PASSWORD
        value: ${farmlokal-db.PASSWORD}
      - key: DB_NAME
        value: ${farmlokal-db.DATABASE}
      - key: REDIS_HOST
        value: ${farmlokal-redis.HOSTNAME}
      - key: REDIS_PORT
        value: ${farmlokal-redis.PORT}
      - key: REDIS_PASSWORD
        value: ${farmlokal-redis.PASSWORD}
databases:
  - name: farmlokal-db
    engine: MYSQL
  - name: farmlokal-redis
    engine: REDIS
```

Deploy:

```bash
doctl apps create --spec app.yaml
```

---

## Post-Deployment Verification

### 1. Health Check

```bash
curl https://your-api-url.com/api/health
```

Expected response:

```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 123.45,
  "services": {
    "database": "connected",
    "redis": "connected"
  }
}
```

### 2. Seed Database

```bash
# SSH into your server or use platform CLI
npm run seed:100k
```

### 3. Run Load Tests

```bash
# Install autocannon locally
npm install -g autocannon

# Test your production API
API_URL=https://your-api-url.com npm run load-test
```

### 4. Monitor Logs

**Render:**

```bash
# View logs in Render dashboard or CLI
render logs --service farmlokal-api --follow
```

**Railway:**

```bash
# View logs in Railway dashboard
railway logs
```

**AWS:**

```bash
# View CloudWatch logs
aws logs tail /ecs/farmlokal-api --follow
```

### 5. Test Key Endpoints

```bash
# Get products
curl https://your-api-url.com/api/products?limit=20

# Get OAuth token
curl -X POST https://your-api-url.com/api/oauth/token \
  -H "Content-Type: application/json" \
  -d '{
    "grant_type": "client_credentials",
    "client_id": "farmlokal-client",
    "client_secret": "farmlokal-secret"
  }'

# Search products
curl https://your-api-url.com/api/products?search=milk&limit=10
```

---

## Performance Optimization Tips

### 1. Enable Connection Pooling

Already configured in `database.ts`:
- Connection limit: 20
- Queue limit: 0 (unlimited)
- Wait for connections: true

### 2. Redis Memory Management

Configure Redis eviction policy for production:

```bash
# For Render/Railway/AWS
redis-cli CONFIG SET maxmemory-policy allkeys-lru
redis-cli CONFIG SET maxmemory 512mb
```

### 3. Database Indexing

Verify indexes are created:

```sql
SHOW INDEX FROM products;
```

Should show composite indexes on:
- `(category, price)`
- `(price, id)`
- `(createdAt, id)`
- `(name, id)`
- FULLTEXT on `name`

### 4. Enable Compression

Already enabled in `app.ts` via `compression()` middleware.

### 5. CDN for Static Assets

If serving static files, use:
- **Cloudflare** (free tier)
- **AWS CloudFront**
- **Render's built-in CDN**

---

## Monitoring & Alerts

### Set Up CloudWatch (AWS)

```bash
# Create alarm for high response time
aws cloudwatch put-metric-alarm \
  --alarm-name high-api-latency \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 2 \
  --metric-name TargetResponseTime \
  --namespace AWS/ApplicationELB \
  --period 60 \
  --statistic Average \
  --threshold 200
```

### Use Render Metrics

Access metrics at: `https://dashboard.render.com/services/<service-id>/metrics`

### Add External Monitoring

- **UptimeRobot** (free): Check API availability
- **New Relic** (free tier): APM monitoring
- **Datadog** (paid): Full observability

---

## Troubleshooting

### Issue: "Connection refused" to database

**Solution:**
1. Check security group allows inbound on port 3306
2. Verify DB host and credentials
3. Ensure backend service is in same VPC (AWS) or region

### Issue: Redis connection timeout

**Solution:**
1. Check Redis host and port
2. Verify Redis password
3. Ensure Redis accepts connections from backend IP
4. Check firewall rules

### Issue: High latency (P95 > 200ms)

**Solution:**
1. Scale up database (increase CPU/RAM)
2. Add read replicas
3. Increase Redis memory
4. Enable database query caching
5. Scale backend instances horizontally

### Issue: "Out of memory" errors

**Solution:**
1. Increase container memory limit
2. Optimize batch sizes in seeding
3. Enable Redis maxmemory-policy
4. Check for memory leaks in logs

---

## Security Checklist

- [ ] All environment variables in secrets (not code)
- [ ] HTTPS enabled on all endpoints
- [ ] CORS configured for specific origins only
- [ ] Rate limiting enabled
- [ ] Database uses strong password
- [ ] Redis has authentication enabled
- [ ] Sensitive data not logged
- [ ] Security headers via Helmet.js
- [ ] OAuth tokens have expiry
- [ ] Database connections use SSL/TLS

---

## Cost Estimation

### Render.com (Monthly)

- Redis Starter: $10
- PostgreSQL Starter: $7 (if using PostgreSQL instead of MySQL)
- Web Service Starter: $7
- **Total: ~$24/month**

### Railway (Monthly)

- Usage-based pricing
- Estimated for low-traffic: $10-20/month
- **Total: ~$10-20/month**

### AWS (Monthly)

- RDS db.t3.micro: $15
- ElastiCache cache.t3.micro: $13
- ECS Fargate (2 tasks): $30
- ALB: $16
- **Total: ~$74/month**

### Digital Ocean (Monthly)

- MySQL Managed DB (1GB): $15
- Redis Managed DB (1GB): $15
- App Platform (Basic): $12
- **Total: ~$42/month**

---

## Next Steps

1. Set up CI/CD pipeline (GitHub Actions, GitLab CI)
2. Configure automated backups for database
3. Implement proper logging aggregation
4. Set up monitoring and alerts
5. Create staging environment
6. Document rollback procedures
7. Plan for database migrations

---

## Support

For issues or questions, refer to:
- Backend README.md
- Platform documentation (Render, Railway, AWS, DO)
- GitHub Issues in your repository

**Happy Deploying! 🚀**
