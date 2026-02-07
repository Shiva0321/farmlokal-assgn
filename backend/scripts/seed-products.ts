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
    imageUrl: `https://picsum.photos/seed/${index}/400/300`,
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

    await pool.execute(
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
    const [rows] = await pool.execute<any>('SELECT COUNT(*) as count FROM products');
    const currentCount = rows[0].count;

    if (currentCount >= targetCount) {
      logger.info(`Database already has ${currentCount} products (target: ${targetCount}). Skipping seeding.`);
      process.exit(0);
    }

    // Ask to truncate if there are existing products
    if (currentCount > 0) {
      logger.info(`Found ${currentCount} existing products. Truncating table...`);
      await pool.execute('TRUNCATE TABLE products');
    }

    // Seed products
    await seedProducts(targetCount);
    
    // Verify count
    const [verifyRows] = await pool.execute<any>('SELECT COUNT(*) as count FROM products');
    logger.info(`Final product count: ${verifyRows[0].count}`);

    process.exit(0);
  } catch (error) {
    logger.error('Seeding failed:', error);
    process.exit(1);
  }
}

main();
