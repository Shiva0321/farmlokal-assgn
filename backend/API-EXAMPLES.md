# API Usage Examples

Comprehensive guide for using the FarmLokal API with practical examples.

## Table of Contents

1. [Authentication](#authentication)
2. [Product Listing](#product-listing)
3. [Filtering & Search](#filtering--search)
4. [Pagination](#pagination)
5. [Webhooks](#webhooks)
6. [Error Handling](#error-handling)
7. [Rate Limiting](#rate-limiting)
8. [Code Examples](#code-examples)

---

## Base URL

```
Local: http://localhost:3001/api
Production: https://your-api-url.com/api
```

---

## Authentication

### Get OAuth Access Token

**Request:**

```bash
curl -X POST http://localhost:3001/api/oauth/token \
  -H "Content-Type: application/json" \
  -d '{
    "grant_type": "client_credentials",
    "client_id": "farmlokal-client",
    "client_secret": "farmlokal-secret"
  }'
```

**Response:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "scope": "read write"
}
```

**Usage:**

```bash
# Use token in subsequent requests
curl http://localhost:3001/api/protected-endpoint \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Token Information

```bash
curl http://localhost:3001/api/oauth/token/info \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**

```json
{
  "active": true,
  "scope": "read write",
  "client_id": "farmlokal-client",
  "token_type": "Bearer",
  "exp": 1705334400,
  "iat": 1705330800
}
```

---

## Product Listing

### Get All Products (Default)

**Request:**

```bash
curl http://localhost:3001/api/products
```

**Response:**

```json
{
  "data": [
    {
      "id": 1,
      "name": "Organic Tomatoes",
      "description": "Fresh organic tomatoes from local farms",
      "price": 89.99,
      "category": "Fresh Vegetables",
      "stock": 150,
      "imageUrl": "https://images.unsplash.com/photo-vegetables",
      "farmerId": 42,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
    // ... 19 more items
  ],
  "pagination": {
    "limit": 20,
    "hasMore": true,
    "nextCursor": "eyJpZCI6MjAsInNvcnRWYWx1ZSI6MjB9"
  },
  "metadata": {
    "total": 100000,
    "cached": false
  }
}
```

### Get Products with Custom Limit

```bash
curl "http://localhost:3001/api/products?limit=50"
```

### Get Single Product

```bash
curl http://localhost:3001/api/products/1
```

**Response:**

```json
{
  "id": 1,
  "name": "Organic Tomatoes",
  "description": "Fresh organic tomatoes from local farms",
  "price": 89.99,
  "category": "Fresh Vegetables",
  "stock": 150,
  "imageUrl": "https://images.unsplash.com/photo-vegetables",
  "farmerId": 42,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

---

## Filtering & Search

### Filter by Category

```bash
curl "http://localhost:3001/api/products?category=Fresh%20Vegetables&limit=20"
```

**Available Categories:**

- Fresh Vegetables
- Fresh Fruits
- Milk & Dairy
- Bakery Products
- Meat & Poultry
- Seafood
- Organic Products
- Grains & Pulses
- Spices & Herbs
- Beverages

### Filter by Price Range

```bash
# Products between ₹50 and ₹200
curl "http://localhost:3001/api/products?minPrice=50&maxPrice=200"
```

### Combine Multiple Filters

```bash
curl "http://localhost:3001/api/products?category=Milk%20%26%20Dairy&minPrice=30&maxPrice=150&limit=10"
```

**Example Response:**

```json
{
  "data": [
    {
      "id": 234,
      "name": "Fresh Cow Milk",
      "price": 65.00,
      "category": "Milk & Dairy",
      "stock": 200
    },
    {
      "id": 235,
      "name": "Greek Yogurt",
      "price": 120.00,
      "category": "Milk & Dairy",
      "stock": 80
    }
    // ... more items
  ],
  "pagination": {
    "limit": 10,
    "hasMore": true,
    "nextCursor": "eyJpZCI6MjQzLCJzb3J0VmFsdWUiOjEyMC4wMH0="
  }
}
```

### Full-Text Search

```bash
# Search for products containing "milk" OR "dairy" OR "fresh"
curl "http://localhost:3001/api/products?search=milk+dairy+fresh&limit=10"
```

**Response:**

```json
{
  "data": [
    {
      "id": 234,
      "name": "Fresh Cow Milk",
      "description": "Pure and fresh cow milk from organic farms",
      "category": "Milk & Dairy",
      "price": 65.00
    },
    {
      "id": 456,
      "name": "Almond Milk",
      "description": "Dairy-free alternative, freshly made",
      "category": "Beverages",
      "price": 150.00
    }
  ]
}
```

### Search with Filters

```bash
curl "http://localhost:3001/api/products?search=organic&category=Fresh%20Vegetables&minPrice=50&maxPrice=300"
```

---

## Sorting

### Sort by Price (Ascending)

```bash
curl "http://localhost:3001/api/products?sortBy=price&sortOrder=asc&limit=20"
```

### Sort by Price (Descending)

```bash
curl "http://localhost:3001/api/products?sortBy=price&sortOrder=desc&limit=20"
```

### Sort by Date (Newest First)

```bash
curl "http://localhost:3001/api/products?sortBy=createdAt&sortOrder=desc&limit=20"
```

### Sort by Name (Alphabetical)

```bash
curl "http://localhost:3001/api/products?sortBy=name&sortOrder=asc&limit=20"
```

**Supported Sort Fields:**

- `price` (default)
- `createdAt`
- `name`
- `id`

---

## Pagination

FarmLokal API uses **cursor-based pagination** for optimal performance with large datasets (1M+ products).

### First Page

```bash
curl "http://localhost:3001/api/products?limit=20&sortBy=price&sortOrder=asc"
```

**Response:**

```json
{
  "data": [ /* 20 products */ ],
  "pagination": {
    "limit": 20,
    "hasMore": true,
    "nextCursor": "eyJpZCI6MjAsInNvcnRWYWx1ZSI6ODkuOTl9"
  }
}
```

### Next Page

```bash
curl "http://localhost:3001/api/products?limit=20&sortBy=price&sortOrder=asc&cursor=eyJpZCI6MjAsInNvcnRWYWx1ZSI6ODkuOTl9"
```

### Pagination Best Practices

1. **Always use same sorting parameters** when paginating
2. **Store cursor** from `pagination.nextCursor` for next request
3. **Check `hasMore`** before fetching next page
4. **Don't skip pages** - cursor pagination doesn't support random page access

### Infinite Scroll Example (JavaScript)

```javascript
async function loadMoreProducts() {
  let allProducts = [];
  let cursor = null;
  let hasMore = true;

  while (hasMore) {
    const url = cursor
      ? `http://localhost:3001/api/products?limit=50&cursor=${cursor}`
      : `http://localhost:3001/api/products?limit=50`;

    const response = await fetch(url);
    const result = await response.json();

    allProducts = allProducts.concat(result.data);
    cursor = result.pagination.nextCursor;
    hasMore = result.pagination.hasMore;

    console.log(`Loaded ${allProducts.length} products...`);
  }

  return allProducts;
}
```

---

## Webhooks

### Receive Webhook Event

**Endpoint:** `POST /api/webhooks/receive`

**Request:**

```bash
curl -X POST http://localhost:3001/api/webhooks/receive \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": "evt_123456789",
    "event_type": "product.updated",
    "timestamp": 1705330800,
    "payload": {
      "product_id": 1,
      "changes": ["price", "stock"],
      "old_price": 89.99,
      "new_price": 79.99,
      "old_stock": 150,
      "new_stock": 175
    }
  }'
```

**Response:**

```json
{
  "success": true,
  "message": "Webhook processed successfully",
  "event_id": "evt_123456789"
}
```

### Webhook Event Types

- `product.created` - New product added
- `product.updated` - Product details changed
- `product.deleted` - Product removed
- `order.created` - New order placed
- `order.updated` - Order status changed
- `inventory.updated` - Stock levels changed

### Idempotency

Webhooks are **idempotent** - sending the same `event_id` multiple times will only be processed once.

**Example:**

```bash
# First request - Success (201)
curl -X POST http://localhost:3001/api/webhooks/receive \
  -H "Content-Type: application/json" \
  -d '{"event_id": "evt_999", "event_type": "product.updated", "timestamp": 1705330800, "payload": {}}'

# Second request with same event_id - Already processed (200)
curl -X POST http://localhost:3001/api/webhooks/receive \
  -H "Content-Type: application/json" \
  -d '{"event_id": "evt_999", "event_type": "product.updated", "timestamp": 1705330800, "payload": {}}'
```

**Response (second request):**

```json
{
  "success": true,
  "message": "Webhook event already processed",
  "event_id": "evt_999"
}
```

---

## System & Utilities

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

**Response:**

```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "server": {
    "uptime": 3600.5,
    "memory": {
      "used": 156.8,
      "total": 512.0,
      "percentage": 30.6
    },
    "cpu": {
      "usage": 12.5
    }
  },
  "database": {
    "status": "connected",
    "activeConnections": 5,
    "maxConnections": 20
  },
  "redis": {
    "status": "connected",
    "connected_clients": 3,
    "used_memory": 10485760,
    "used_memory_rss": 15728640
  },
  "api": {
    "totalRequests": 15234,
    "avgResponseTime": 85.3,
    "requestsPerSecond": 4.2
  }
}
```

### Get All Categories

```bash
curl http://localhost:3001/api/products/categories
```

**Response:**

```json
{
  "categories": [
    "Fresh Vegetables",
    "Fresh Fruits",
    "Milk & Dairy",
    "Bakery Products",
    "Meat & Poultry",
    "Seafood",
    "Organic Products",
    "Grains & Pulses",
    "Spices & Herbs",
    "Beverages"
  ],
  "total": 10
}
```

### Get Product Count

```bash
curl http://localhost:3001/api/products/count
```

**Response:**

```json
{
  "count": 100000
}
```

---

## Error Handling

### Standard Error Response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request parameters",
    "details": {
      "limit": "Must be between 1 and 100"
    }
  }
}
```

### Common HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | Success | Product fetched successfully |
| 201 | Created | Webhook event processed (first time) |
| 400 | Bad Request | Invalid parameters |
| 401 | Unauthorized | Missing/invalid OAuth token |
| 404 | Not Found | Product ID doesn't exist |
| 429 | Rate Limit Exceeded | Too many requests |
| 500 | Internal Server Error | Server-side error |
| 503 | Service Unavailable | Database/Redis down |

### Example Error Scenarios

**Invalid Product ID:**

```bash
curl http://localhost:3001/api/products/999999999
```

Response (404):

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Product not found"
  }
}
```

**Invalid Query Parameters:**

```bash
curl "http://localhost:3001/api/products?limit=1000"
```

Response (400):

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "limit must be between 1 and 100"
  }
}
```

---

## Rate Limiting

Default rate limits:

- **Standard endpoints**: 100 requests per minute per IP
- **Webhook endpoints**: 1000 requests per minute per IP
- **Auth endpoints**: 10 requests per minute per IP

### Rate Limit Headers

Every response includes:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1705330860
```

### Rate Limit Exceeded

Response (429):

```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests, please try again later",
    "details": {
      "limit": 100,
      "window": "60 seconds",
      "retryAfter": 45
    }
  }
}
```

Wait for `Retry-After` seconds before retrying.

---

## Code Examples

### JavaScript (Fetch API)

```javascript
// Get products with filters
async function getProducts(filters = {}) {
  const params = new URLSearchParams({
    limit: filters.limit || 20,
    ...(filters.category && { category: filters.category }),
    ...(filters.minPrice && { minPrice: filters.minPrice }),
    ...(filters.maxPrice && { maxPrice: filters.maxPrice }),
    ...(filters.search && { search: filters.search }),
    ...(filters.sortBy && { sortBy: filters.sortBy }),
    ...(filters.sortOrder && { sortOrder: filters.sortOrder }),
    ...(filters.cursor && { cursor: filters.cursor }),
  });

  const response = await fetch(`http://localhost:3001/api/products?${params}`);
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return await response.json();
}

// Usage
const products = await getProducts({
  category: 'Fresh Vegetables',
  minPrice: 50,
  maxPrice: 200,
  sortBy: 'price',
  sortOrder: 'asc'
});

console.log(products.data);
```

### Python (Requests)

```python
import requests

def get_products(filters=None):
    """
    Get products with optional filters
    """
    base_url = "http://localhost:3001/api/products"
    params = filters or {}
    
    response = requests.get(base_url, params=params)
    response.raise_for_status()
    
    return response.json()

# Usage
products = get_products({
    'category': 'Milk & Dairy',
    'minPrice': 30,
    'maxPrice': 150,
    'limit': 50
})

for product in products['data']:
    print(f"{product['name']} - ₹{product['price']}")
```

### Node.js (Axios)

```javascript
const axios = require('axios');

class FarmLokalAPI {
  constructor(baseURL = 'http://localhost:3001/api') {
    this.client = axios.create({
      baseURL,
      timeout: 10000,
    });
  }

  async getProducts(filters = {}) {
    const response = await this.client.get('/products', {
      params: filters
    });
    return response.data;
  }

  async getProduct(id) {
    const response = await this.client.get(`/products/${id}`);
    return response.data;
  }

  async searchProducts(query, filters = {}) {
    const response = await this.client.get('/products', {
      params: { search: query, ...filters }
    });
    return response.data;
  }

  async getOAuthToken(clientId, clientSecret) {
    const response = await this.client.post('/oauth/token', {
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret
    });
    return response.data;
  }
}

// Usage
const api = new FarmLokalAPI();

(async () => {
  // Get products
  const products = await api.getProducts({
    category: 'Fresh Fruits',
    limit: 20
  });

  // Search products
  const searchResults = await api.searchProducts('organic');

  // Get single product
  const product = await api.getProduct(1);
})();
```

### cURL with Variables

```bash
#!/bin/bash

API_URL="http://localhost:3001/api"
CATEGORY="Fresh Vegetables"
MIN_PRICE=50
MAX_PRICE=200
LIMIT=20

# Get products with filters
curl -G "$API_URL/products" \
  --data-urlencode "category=$CATEGORY" \
  --data-urlencode "minPrice=$MIN_PRICE" \
  --data-urlencode "maxPrice=$MAX_PRICE" \
  --data-urlencode "limit=$LIMIT" \
  | jq '.data[] | {name, price, stock}'
```

---

## Performance Tips

### 1. Use Pagination

Don't fetch all products at once. Use `limit` parameter:

```bash
# Bad: Fetching 10,000 products
curl "http://localhost:3001/api/products?limit=10000"

# Good: Paginate with 50 items per page
curl "http://localhost:3001/api/products?limit=50"
```

### 2. Leverage Caching

Identical requests within 5 minutes are served from Redis cache:

```bash
# First request - Cache miss (takes ~150ms)
curl "http://localhost:3001/api/products?category=Fresh%20Vegetables"

# Second request - Cache hit (takes ~10ms)
curl "http://localhost:3001/api/products?category=Fresh%20Vegetables"
```

### 3. Use Specific Filters

More specific queries = faster responses:

```bash
# Slower: No filters
curl "http://localhost:3001/api/products?limit=100"

# Faster: With category filter
curl "http://localhost:3001/api/products?category=Fresh%20Vegetables&limit=100"
```

### 4. Compress Responses

Use gzip compression (automatically enabled):

```bash
curl -H "Accept-Encoding: gzip" http://localhost:3001/api/products
```

---

## Testing with Postman

1. Import collection: `FarmLokal-API.postman_collection.json`
2. Set environment variable: `base_url = http://localhost:3001/api`
3. Run "Get Access Token" request first (saves token automatically)
4. Use saved token for authenticated requests

---

## Need Help?

- Check [Backend README](./README.md) for architecture details
- See [Deployment Guide](./DEPLOYMENT.md) for hosting instructions
- Review API logs for debugging
- Open GitHub issue for bugs

**Happy Building! 🚀**
