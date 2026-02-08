import pool from '../src/config/database';
import { logger } from '../src/utils/logger';

// Categories for FarmLokal products
const CATEGORIES = [
  'Milk & Dairy',
  'Fresh Vegetables',
  'Fresh Fruits',
  'Groceries',
  'Organic Products',
  'Farm Fresh Eggs',
  'Honey & Jaggery',
  'Grains & Pulses',
  'Spices & Herbs',
  'Cooking Oils',
];

// Product name templates for each category
const PRODUCT_TEMPLATES: Record<string, { names: string[]; descriptions: string[] }> = {
  'Milk & Dairy': {
    names: ['Fresh Cow Milk', 'Buffalo Milk', 'A2 Milk', 'Curd', 'Paneer', 'Buttermilk', 'Ghee', 'Cream', 'Cheese', 'Lassi'],
    descriptions: [
      'Farm fresh, delivered daily from local dairy farms',
      'Pure and unadulterated, rich in nutrients',
      'Sourced from grass-fed cows, no preservatives',
      'Homemade style, thick and creamy texture',
    ],
  },
  'Fresh Vegetables': {
    names: ['Tomatoes', 'Onions', 'Potatoes', 'Spinach', 'Carrots', 'Cauliflower', 'Cabbage', 'Brinjal', 'Capsicum', 'Green Beans', 'Lady Finger', 'Bottle Gourd', 'Bitter Gourd', 'Cucumber', 'Pumpkin'],
    descriptions: [
      'Freshly harvested from local farms',
      'Pesticide-free, naturally grown',
      'Hand-picked for quality',
      'Farm to table in 24 hours',
    ],
  },
  'Fresh Fruits': {
    names: ['Apples', 'Bananas', 'Oranges', 'Mangoes', 'Grapes', 'Papaya', 'Watermelon', 'Pomegranate', 'Guava', 'Pineapple', 'Strawberries', 'Kiwi', 'Chikoo', 'Custard Apple'],
    descriptions: [
      'Sweet and juicy, naturally ripened',
      'Premium quality, handpicked',
      'Seasonal fresh, from local orchards',
      'Rich in vitamins and minerals',
    ],
  },
  'Groceries': {
    names: ['Rice', 'Wheat Flour', 'Sugar', 'Salt', 'Tea', 'Coffee', 'Noodles', 'Pasta', 'Bread', 'Biscuits'],
    descriptions: [
      'Premium quality, carefully sourced',
      'Essential household item, best quality',
      'Pure and fresh, no additives',
      'Daily essentials for your kitchen',
    ],
  },
  'Organic Products': {
    names: ['Organic Rice', 'Organic Wheat', 'Organic Vegetables Box', 'Organic Fruits Box', 'Organic Jaggery', 'Organic Honey', 'Organic Turmeric', 'Organic Ginger', 'Organic Garlic'],
    descriptions: [
      'Certified organic, grown without chemicals',
      '100% natural, sustainably farmed',
      'Chemical-free, earth-friendly farming',
      'From verified organic farms',
    ],
  },
  'Farm Fresh Eggs': {
    names: ['Country Eggs', 'Brown Eggs', 'Organic Eggs', 'Free Range Eggs', 'Duck Eggs', 'Quail Eggs'],
    descriptions: [
      'Farm fresh, from free-roaming hens',
      'High in protein, natural feed only',
      'Collected daily from local farms',
      'Rich in omega-3, cage-free hens',
    ],
  },
  'Honey & Jaggery': {
    names: ['Raw Honey', 'Forest Honey', 'Multiflora Honey', 'Palm Jaggery', 'Sugarcane Jaggery', 'Date Jaggery', 'Coconut Jaggery'],
    descriptions: [
      'Pure and unprocessed, directly from beekeepers',
      'Natural sweetener, chemical-free',
      'Traditional methods, authentic taste',
      'Healthy alternative to refined sugar',
    ],
  },
  'Grains & Pulses': {
    names: ['Toor Dal', 'Moong Dal', 'Chana Dal', 'Urad Dal', 'Masoor Dal', 'Basmati Rice', 'Brown Rice', 'Rajma', 'Chole', 'Black Eyed Peas'],
    descriptions: [
      'High quality, sorted and cleaned',
      'Rich in protein and fiber',
      'Sourced from premium farms',
      'Stone-ground for freshness',
    ],
  },
  'Spices & Herbs': {
    names: ['Turmeric Powder', 'Chili Powder', 'Coriander Powder', 'Cumin Seeds', 'Mustard Seeds', 'Cardamom', 'Cinnamon', 'Cloves', 'Black Pepper', 'Fresh Coriander', 'Fresh Mint'],
    descriptions: [
      'Freshly ground, aromatic and flavorful',
      'Pure spices, no adulteration',
      'Traditional stone-ground method',
      'Sourced from spice farms',
    ],
  },
  'Cooking Oils': {
    names: ['Mustard Oil', 'Groundnut Oil', 'Coconut Oil', 'Sunflower Oil', 'Sesame Oil', 'Olive Oil', 'Rice Bran Oil', 'Cold Pressed Oil'],
    descriptions: [
      'Cold pressed, retains natural nutrients',
      'Pure and unrefined, traditional extraction',
      'Healthy cooking choice, no trans fats',
      'Premium quality, first press',
    ],
  },
};

// Generate random price based on category
function generatePrice(category: string): number {
  const priceRanges: Record<string, [number, number]> = {
    'Milk & Dairy': [30, 500],
    'Fresh Vegetables': [20, 200],
    'Fresh Fruits': [50, 400],
    'Groceries': [30, 800],
    'Organic Products': [80, 1000],
    'Farm Fresh Eggs': [50, 300],
    'Honey & Jaggery': [100, 800],
    'Grains & Pulses': [50, 400],
    'Spices & Herbs': [30, 500],
    'Cooking Oils': [100, 600],
  };
  const [min, max] = priceRanges[category] || [50, 500];
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

// Generate random stock
function generateStock(): number {
  return Math.floor(Math.random() * 500) + 10;
}

// Get category-specific image URL
function getCategoryImageUrl(category: string, index: number): string {
  // Use real product images for each category
  const categoryImages: Record<string, string[]> = {
    'Milk & Dairy': [
      'https://images.unsplash.com/photo-1563636619-e9143da7973b',
      'https://images.unsplash.com/photo-1550583724-b2692b85b150',
      'https://images.unsplash.com/photo-1628088062854-d1870b4553da',
    ],
    'Fresh Vegetables': [
      'https://images.unsplash.com/photo-1540420773420-3366772f4999',
      'https://images.unsplash.com/photo-1597362925123-77861d3fbac7',
      'https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c',
    ],
    'Fresh Fruits': [
      'https://images.unsplash.com/photo-1619566636858-adf3ef46400b',
      'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea',
      'https://images.unsplash.com/photo-1610832958506-aa56368176cf',
    ],
    'Groceries': [
      'https://images.unsplash.com/photo-1604719312566-8912e9227c6a',
      'https://images.unsplash.com/photo-1543168256-418811576931',
      'https://images.unsplash.com/photo-1586201375761-83865001e31c',
    ],
    'Organic Products': [
      'https://images.unsplash.com/photo-1488459716781-31db52582fe9',
      'https://images.unsplash.com/photo-1542838132-92c53300491e',
      'https://images.unsplash.com/photo-1576045057995-568f588f82fb',
    ],
    'Farm Fresh Eggs': [
      'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f',
      'https://images.unsplash.com/photo-1569288063643-5d29ad64df09',
      'https://images.unsplash.com/photo-1506976785307-8732e854ad03',
    ],
    'Honey & Jaggery': [
      'https://images.unsplash.com/photo-1587049352846-4a222e784d38',
      'https://images.unsplash.com/photo-1558642084-fd07fae5282e',
      'https://images.unsplash.com/photo-1471943311424-646960669fbc',
    ],
    'Grains & Pulses': [
      'https://images.unsplash.com/photo-1586201375761-83865001e31c',
      'https://images.unsplash.com/photo-1608797178974-15b35a64ede9',
      'https://images.unsplash.com/photo-1596797038530-2c107229654b',
    ],
    'Spices & Herbs': [
      'https://images.unsplash.com/photo-1596040033229-a0b3e46d67e6',
      'https://images.unsplash.com/photo-1506368249639-73a05d6f6488',
      'https://images.unsplash.com/photo-1555507036-ab1f4038808a',
    ],
    'Cooking Oils': [
      'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5',
      'https://images.unsplash.com/photo-1608000920686-0062ff2d8533',
      'https://images.unsplash.com/photo-1615485290382-441e4d049cb5',
    ],
  };
  
  const images = categoryImages[category] || ['https://images.unsplash.com/photo-1505253758473-96b7015fcd40'];
  const imageIndex = index % images.length;
  return `${images[imageIndex]}?w=400&h=300&fit=crop&q=80`;
}

// Generate product data
function generateProduct(index: number): {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  imageUrl: string;
} {
  const category = CATEGORIES[index % CATEGORIES.length];
  const template = PRODUCT_TEMPLATES[category];
  const nameIndex = index % template.names.length;
  const descIndex = index % template.descriptions.length;
  
  // Add variation to names to create more unique products
  const variation = Math.floor(index / (CATEGORIES.length * template.names.length)) + 1;
  const suffix = variation > 1 ? ` - Pack ${variation}` : '';
  
  const weight = ['250g', '500g', '1kg', '2kg', '5kg'][Math.floor(Math.random() * 5)];
  const weightSuffix = Math.random() > 0.5 ? ` (${weight})` : '';

  return {
    name: template.names[nameIndex] + weightSuffix + suffix,
    description: template.descriptions[descIndex],
    price: generatePrice(category),
    category,
    stock: generateStock(),
    imageUrl: getCategoryImageUrl(category, index),
  };
}

// Seed products in batches
async function seedProducts(totalProducts: number, batchSize: number = 1000): Promise<void> {
  logger.info(`Starting to seed ${totalProducts} products...`);

  const startTime = Date.now();
  let totalInserted = 0;

  for (let i = 0; i < totalProducts; i += batchSize) {
    const currentBatch = Math.min(batchSize, totalProducts - i);
    const products = [];

    for (let j = 0; j < currentBatch; j++) {
      products.push(generateProduct(i + j));
    }

    // Build bulk insert query
    const values = products.map((p) => [
      p.name,
      p.description,
      p.price,
      p.category,
      p.stock,
      p.imageUrl,
    ]);

    const placeholders = products.map(() => '(?, ?, ?, ?, ?, ?)').join(', ');
    const flatValues = values.flat();

    await pool.query(
      `INSERT INTO products (name, description, price, category, stock, image_url) VALUES ${placeholders}`,
      flatValues
    );

    totalInserted += currentBatch;
    
    if (totalInserted % 10000 === 0 || totalInserted === totalProducts) {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      const rate = Math.round(totalInserted / parseFloat(elapsed));
      logger.info(`Progress: ${totalInserted}/${totalProducts} products (${rate}/s)`);
    }
  }

  const totalTime = ((Date.now() - startTime) / 1000).toFixed(2);
  logger.info(`✅ Seeding complete! Inserted ${totalInserted} products in ${totalTime}s`);
}

// Main function
async function main(): Promise<void> {
  const targetCount = parseInt(process.argv[2] || '100000', 10);
  
  try {
    // Check current count
    const [rows] = await pool.query<any>('SELECT COUNT(*) as count FROM products');
    const currentCount = rows[0].count;

    if (currentCount >= targetCount) {
      logger.info(`Database already has ${currentCount} products (target: ${targetCount}). Skipping seeding.`);
      process.exit(0);
    }

    // Ask to truncate if there are existing products
    if (currentCount > 0) {
      logger.info(`Found ${currentCount} existing products. Truncating table...`);
      await pool.query('TRUNCATE TABLE products');
    }

    // Seed products
    await seedProducts(targetCount);
    
    // Verify count
    const [verifyRows] = await pool.query<any>('SELECT COUNT(*) as count FROM products');
    logger.info(`Final product count: ${verifyRows[0].count}`);

    process.exit(0);
  } catch (error) {
    logger.error('Seeding failed:', error);
    process.exit(1);
  }
}

main();
