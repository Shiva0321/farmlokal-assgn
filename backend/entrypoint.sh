#!/bin/sh
set -e

echo "⏳ Waiting for MySQL to be ready..."
until node -e "
  const mysql = require('mysql2/promise');
  (async () => {
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });
    await conn.ping();
    await conn.end();
  })();
" 2>/dev/null; do
  echo "  MySQL not ready yet, retrying in 3s..."
  sleep 3
done
echo "✅ MySQL is ready"

# Ensure tables exist before seeding (same DDL as database.ts)
echo "📦 Ensuring tables exist..."
node -e "
  const mysql = require('mysql2/promise');
  (async () => {
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });
    await conn.execute(\`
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
        INDEX idx_category (category),
        INDEX idx_price (price),
        INDEX idx_created_at (created_at),
        INDEX idx_name (name(100)),
        INDEX idx_category_price (category, price),
        INDEX idx_price_id (price, id),
        INDEX idx_created_at_id (created_at, id),
        INDEX idx_name_id (name(100), id),
        FULLTEXT INDEX idx_fulltext_search (name, description)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    \`);
    await conn.execute(\`
      CREATE TABLE IF NOT EXISTS webhook_events (
        id INT AUTO_INCREMENT PRIMARY KEY,
        event_id VARCHAR(100) UNIQUE NOT NULL,
        event_type VARCHAR(100) NOT NULL,
        payload JSON,
        processed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_event_id (event_id),
        INDEX idx_event_type (event_type)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    \`);
    await conn.end();
    console.log('✅ Tables verified');
  })();
"

# Check if products table has data (default to -1 on failure = skip seed)
COUNT=$(node -e "
  const mysql = require('mysql2/promise');
  (async () => {
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });
    const [rows] = await conn.execute('SELECT COUNT(*) as c FROM products');
    console.log(rows[0].c);
    await conn.end();
  })();
" 2>/dev/null || echo "-1")

if [ "$COUNT" = "-1" ]; then
  echo "⚠️  Could not check product count — skipping seed (data may already exist)"
elif [ "$COUNT" = "0" ]; then
  echo "🌱 No products found — seeding 1,000,000 products..."
  node dist/scripts/seed-products.js 1000000
  echo "✅ Seeding complete"
else
  echo "✅ Products already exist ($COUNT rows) — skipping seed"
fi

# Flush Redis cache to clear stale entries from previous deployments
echo "🧹 Flushing Redis cache..."
node -e "
  const { createClient } = require('redis');
  (async () => {
    try {
      const client = createClient({ url: 'redis://' + (process.env.REDIS_HOST || 'redis') + ':' + (process.env.REDIS_PORT || 6379) });
      await client.connect();
      await client.flushDb();
      await client.quit();
      console.log('✅ Redis cache flushed');
    } catch (e) {
      console.log('⚠️  Redis flush failed (non-critical):', e.message);
    }
  })();
"

echo "🚀 Starting server..."
exec node dist/src/app.js
