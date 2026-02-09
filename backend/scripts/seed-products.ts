import pool from '../src/config/database';
import { logger } from '../src/utils/logger';

// ============================================================================
// FarmLokal Seed Data
// ---------------------------------------------------------------------------
// FarmLokal is a hyperlocal marketplace connecting households directly with
// local farmers, doodhwalas, FPOs and small brands for daily essentials like
// milk, dairy, vegetables, fruits and groceries. This seed script generates
// realistic product catalogue data that mirrors what FarmLokal customers
// actually see and buy every day.
//
// The data is designed to:
//   - Reflect real Indian hyperlocal grocery pricing (INR)
//   - Include actual local farmer / FPO / brand names as sources
//   - Cover seasonal and regional product variety
//   - Generate 100k–1M+ rows for performance benchmarking
// ============================================================================

// ---------------------------------------------------------------------------
// Categories – mirrors the FarmLokal app navigation
// ---------------------------------------------------------------------------
const CATEGORIES = [
  'Milk & Dairy',
  'Fresh Vegetables',
  'Fresh Fruits',
  'Groceries & Staples',
  'Organic & Natural',
  'Farm Fresh Eggs',
  'Honey & Jaggery',
  'Grains & Pulses',
  'Spices & Masala',
  'Cold Pressed Oils',
  'Bakery & Snacks',
  'Seasonal Specials',
] as const;

type Category = (typeof CATEGORIES)[number];

// ---------------------------------------------------------------------------
// Local sourcing tags – simulates FarmLokal's farm-to-door traceability
// ---------------------------------------------------------------------------
const LOCAL_SOURCES = [
  'Ramesh Dairy Farm, Manesar',
  'Sunita Devi FPO, Palwal',
  'Gurukul Organics, Sonipat',
  'Balaji Goshala, Faridabad',
  'Kisaan Fresh Collective, Rohtak',
  'Doodhwala Mahesh, Sector 15 Gurugram',
  'Nandini Farmers Group, Rewari',
  'Fresh Basket FPO, Jhajjar',
  'Kamdhenu Dairy, Hisar',
  'Sahyadri Farms, Nashik',
  'Amul Preferred Dairy, Anand',
  'Parvati Organic Farms, Dehradun',
  'Raithu Mitra FPO, Warangal',
  'Green Roots Collective, Pune',
  'Maa Vindhyavasini FPO, Varanasi',
  'Krishi Vikas FPO, Lucknow',
  'Dharti Organic, Jaipur',
  'Sahaj Farmer Network, Ahmedabad',
  'Annapurna Women FPO, Indore',
  'Prakruti Naturals, Bengaluru',
];

// ---------------------------------------------------------------------------
// Product templates per category
// Each product has multiple realistic names, rich descriptions that reflect
// FarmLokal's value prop, and weight / unit variants.
// ---------------------------------------------------------------------------
interface ProductTemplate {
  names: string[];
  descriptions: string[];
  units: string[];
  priceRange: [number, number]; // INR min, max
}

const PRODUCT_TEMPLATES: Record<Category, ProductTemplate> = {
  'Milk & Dairy': {
    names: [
      'Farm Fresh Cow Milk',
      'Full Cream Buffalo Milk',
      'A2 Gir Cow Milk',
      'Desi Dahi (Curd)',
      'Fresh Paneer',
      'Chaach (Buttermilk)',
      'Desi Ghee',
      'Malai (Fresh Cream)',
      'Shrikhand',
      'Makkhan (White Butter)',
      'Flavoured Lassi',
      'Toned Milk',
      'Khoya (Mawa)',
      'Cottage Cheese Cubes',
      'Fresh Whey Protein Drink',
    ],
    descriptions: [
      'Delivered before 7 AM from local doodhwalas — no pasteurisation, no packets, just pure farm milk straight to your doorstep via FarmLokal',
      'Thick and creamy buffalo milk sourced from Balaji Goshala. FarmLokal ensures every litre is traceable back to the farm',
      'A2 beta-casein milk from desi Gir cows raised on organic feed. Part of FarmLokal\'s premium doodh subscription',
      'Hand-set dahi made the traditional way. Our doodhwala partners culture it overnight for that authentic homemade taste',
      'Freshly pressed paneer, soft and crumbly. Made from full-cream milk by FarmLokal\'s dairy partners within 12 hours of delivery',
      'Refreshing chaach churned from farm curd with rock salt and cumin. Perfect for Indian summers, available daily on FarmLokal',
      'Bilona method desi ghee — slow churned from A2 curd. Sourced through FarmLokal\'s FPO network in Haryana',
      'Fresh malai skimmed daily from whole milk. Order on FarmLokal for same-morning delivery',
    ],
    units: ['500ml', '1L', '2L', '5L', '200g', '500g', '1kg'],
    priceRange: [28, 650],
  },

  'Fresh Vegetables': {
    names: [
      'Desi Tomatoes',
      'Pyaaz (Onions)',
      'Aloo (Potatoes)',
      'Palak (Spinach)',
      'Gajar (Carrots)',
      'Phool Gobi (Cauliflower)',
      'Patta Gobi (Cabbage)',
      'Baingan (Brinjal)',
      'Shimla Mirch (Capsicum)',
      'French Beans',
      'Bhindi (Lady Finger)',
      'Lauki (Bottle Gourd)',
      'Karela (Bitter Gourd)',
      'Kheera (Cucumber)',
      'Kaddu (Pumpkin)',
      'Turai (Ridge Gourd)',
      'Methi (Fenugreek Leaves)',
      'Hari Mirch (Green Chillies)',
      'Adrak (Ginger)',
      'Lehsun (Garlic)',
      'Dhaniya Patta (Fresh Coriander)',
      'Pudina (Fresh Mint)',
      'Curry Patta (Curry Leaves)',
      'Tinda (Round Gourd)',
      'Arbi (Colocasia)',
    ],
    descriptions: [
      'Harvested at dawn from farms within 30 km. FarmLokal\'s same-day harvest-to-home promise means your sabzi is never more than 24 hours old',
      'Naturally grown, pesticide-free vegetables from Kisaan Fresh Collective. FarmLokal tracks every batch from field to kitchen',
      'Hand-picked by FarmLokal\'s quality team at the farm gate. We reject anything that doesn\'t meet our freshness standard',
      'Sourced from small-holder farmers in Haryana & UP. Every purchase on FarmLokal puts more money directly in the farmer\'s pocket',
      'Seasonal and local — we don\'t fly in vegetables from across the country. FarmLokal keeps it hyperlocal and honest',
      'No cold storage, no wax coating. What you get from FarmLokal is exactly what the farmer harvested this morning',
    ],
    units: ['250g', '500g', '1kg', '2kg', '1 pc', '1 bunch', '6 pcs'],
    priceRange: [15, 180],
  },

  'Fresh Fruits': {
    names: [
      'Desi Kela (Banana)',
      'Seb (Apple)',
      'Santra (Orange)',
      'Alphonso Mango',
      'Angoor (Grapes)',
      'Papita (Papaya)',
      'Tarbooz (Watermelon)',
      'Anaar (Pomegranate)',
      'Amrood (Guava)',
      'Ananas (Pineapple)',
      'Strawberry',
      'Kiwi',
      'Chikoo (Sapota)',
      'Sitaphal (Custard Apple)',
      'Nashpati (Pear)',
      'Mausami (Sweet Lime)',
      'Jamun (Black Plum)',
      'Litchi',
      'Anar Dana (Pomegranate Seeds)',
      'Jackfruit (Kathal)',
    ],
    descriptions: [
      'Tree-ripened, never chemically treated. FarmLokal sources fruits from verified orchards and delivers within 24 hours of picking',
      'Seasonal and local — FarmLokal brings you the best of what\'s naturally available in your region right now',
      'Handpicked for sweetness and freshness by our farm-side quality team. No carbide ripening, guaranteed',
      'Premium quality fruits from Sahyadri Farms and other trusted FPO partners. FarmLokal ensures full traceability',
      'Rich in vitamins and naturally sweet. Part of FarmLokal\'s weekly fruit basket subscription for health-conscious families',
      'Straight from the orchard to your fruit bowl. FarmLokal\'s cold-chain keeps every fruit at peak freshness',
    ],
    units: ['500g', '1kg', '2kg', '1 dozen', '1 pc', '6 pcs', '250g punnet'],
    priceRange: [30, 450],
  },

  'Groceries & Staples': {
    names: [
      'Basmati Rice (Aged)',
      'Whole Wheat Atta',
      'Desi Sugar (Khandsari)',
      'Rock Salt (Sendha Namak)',
      'CTC Tea',
      'Filter Coffee Powder',
      'Sooji (Semolina)',
      'Besan (Gram Flour)',
      'Maida (Refined Flour)',
      'Poha (Flattened Rice)',
      'Dalia (Broken Wheat)',
      'Murmura (Puffed Rice)',
      'Sabudana (Sago)',
      'Ragi Flour (Finger Millet)',
      'Jowar Flour (Sorghum)',
      'Bajra Atta (Pearl Millet)',
      'Multigrain Atta',
      'Jaggery Powder',
      'Papad (Handmade)',
      'Pickle (Homemade Achaar)',
    ],
    descriptions: [
      'Sourced through FarmLokal\'s FPO partnerships — grain is stored in clean godowns and delivered fresh. No middlemen, fair farmer price',
      'Chakki-ground atta from Rajasthan wheat. FarmLokal works with women FPOs to process and pack at the village level',
      'Daily kitchen essentials curated by FarmLokal. We audit every supplier for quality and freshness',
      'Traditional processing, authentic taste. FarmLokal brings forgotten desi staples back to urban kitchens',
      'Premium quality, hand-sorted. Our farmers earn 20-30% more by selling directly through FarmLokal instead of mandis',
      'Packed at source — no repackaging or mixing. FarmLokal\'s transparent supply chain means you know exactly what you\'re eating',
    ],
    units: ['500g', '1kg', '2kg', '5kg', '10kg', '250g', '200g'],
    priceRange: [25, 800],
  },

  'Organic & Natural': {
    names: [
      'Organic Toor Dal',
      'Organic Basmati Rice',
      'Organic Wheat Atta',
      'Organic Sabzi Box (Seasonal)',
      'Organic Fruit Box (Seasonal)',
      'Organic Jaggery Block',
      'Organic Raw Honey',
      'Organic Haldi (Turmeric)',
      'Organic Adrak (Ginger)',
      'Organic Lehsun (Garlic)',
      'Organic A2 Ghee',
      'Organic Amla Powder',
      'Organic Moringa Powder',
      'Organic Flax Seeds',
      'Organic Chia Seeds',
    ],
    descriptions: [
      'Certified organic by FSSAI / India Organic. FarmLokal partners with verified organic farms to bring chemical-free food to your table',
      '100% natural, sustainably farmed. Every organic product on FarmLokal is traceable to the specific farm and farmer who grew it',
      'No synthetic fertilizers, no pesticides. FarmLokal\'s organic range supports farmers transitioning to regenerative agriculture',
      'From verified organic FPOs across India. FarmLokal audits farms quarterly and maintains full batch traceability',
      'Premium organic essentials for health-conscious families. Subscribe on FarmLokal and save 15% on weekly organic baskets',
    ],
    units: ['250g', '500g', '1kg', '2kg', '500ml', '1L', '100g'],
    priceRange: [80, 1200],
  },

  'Farm Fresh Eggs': {
    names: [
      'Desi Country Eggs',
      'Brown Eggs (Free Range)',
      'Organic Eggs',
      'Kadaknath Eggs',
      'Duck Eggs',
      'Quail Eggs',
      'Protein Plus Eggs (Omega-3)',
      'Farm Eggs Value Pack',
    ],
    descriptions: [
      'Collected this morning from free-roaming desi hens. FarmLokal delivers eggs within 12 hours of collection — freshness you can taste',
      'Free range, hormone-free. Our partner poultry farms in Haryana follow ethical farming practices audited by FarmLokal',
      'Rich in omega-3 from natural-feed hens. FarmLokal\'s egg subscription ensures you never run out of your daily protein',
      'Premium Kadaknath black chicken eggs — rare, nutritious and highly sought-after. Available exclusively on FarmLokal',
      'High protein, farm fresh. FarmLokal\'s cold-chain ensures eggs reach you unbroken and at the right temperature',
    ],
    units: ['6 pcs', '12 pcs', '30 pcs (tray)', '1 dozen', '15 pcs'],
    priceRange: [45, 350],
  },

  'Honey & Jaggery': {
    names: [
      'Raw Multiflora Honey',
      'Forest Honey (Wild)',
      'Litchi Honey',
      'Mustard Honey',
      'Neem Honey',
      'Palm Jaggery (Tal Gur)',
      'Sugarcane Jaggery',
      'Date Jaggery (Khejur Gur)',
      'Coconut Jaggery',
      'Jaggery Powder',
      'Honey with Cinnamon',
      'Honey Lemon Ginger Mix',
    ],
    descriptions: [
      'Pure and unprocessed — sourced directly from beekeepers in the Aravalli forests. FarmLokal ensures zero adulteration with lab reports on every batch',
      'Traditional jaggery made in village kolhus. FarmLokal\'s artisanal sweetener range replaces refined sugar with healthier alternatives',
      'NMR tested, no added sugar. FarmLokal partners with tribal beekeeper cooperatives to bring authentic forest honey to your home',
      'Healthy alternative to refined sugar. Made using age-old methods by rural artisans, fairly traded through FarmLokal',
      'Packed at the source village — FarmLokal\'s traceability means you know the forest, the beekeeper and the harvest date',
    ],
    units: ['250g', '500g', '1kg', '150ml', '350ml', '500ml', '1L'],
    priceRange: [99, 899],
  },

  'Grains & Pulses': {
    names: [
      'Toor Dal (Arhar)',
      'Moong Dal (Yellow)',
      'Moong Sabut (Green Gram)',
      'Chana Dal',
      'Urad Dal (Split)',
      'Urad Sabut (Black Gram)',
      'Masoor Dal (Red Lentil)',
      'Rajma (Kidney Beans)',
      'Chole (Kabuli Chana)',
      'Lobia (Black Eyed Peas)',
      'Moth Beans',
      'Horse Gram (Kulthi)',
      'Sona Masoori Rice',
      'Brown Rice (Unpolished)',
      'Black Rice (Forbidden)',
      'Red Rice (Kerala)',
      'Millet Mix (Siridhanya)',
      'Foxtail Millet (Kangni)',
      'Little Millet (Kutki)',
      'Barnyard Millet (Sanwa)',
    ],
    descriptions: [
      'Hand-sorted, stone-free dal from FPO partners in Madhya Pradesh. FarmLokal cuts out the middlemen so farmers earn more and you pay less',
      'Premium quality grains sourced from rain-fed farms. FarmLokal promotes millets and traditional grains for better nutrition and farmer livelihoods',
      'Rich in protein and fibre. Part of FarmLokal\'s monthly pantry subscription that saves families 20% on staple purchases',
      'Sourced from MP, Rajasthan and Karnataka through FPO partnerships. FarmLokal\'s dal range is sorted, cleaned and packed at the farm level',
      'Ancient grains and millets — FarmLokal is bringing back traditional Indian superfoods while supporting small-holder millet farmers',
      'No polishing, no bleaching — what you get is whole and real. FarmLokal\'s grains are processed minimally for maximum nutrition',
    ],
    units: ['500g', '1kg', '2kg', '5kg', '250g'],
    priceRange: [55, 420],
  },

  'Spices & Masala': {
    names: [
      'Haldi Powder (Turmeric)',
      'Lal Mirch Powder (Red Chilli)',
      'Dhaniya Powder (Coriander)',
      'Jeera (Cumin Seeds)',
      'Rai (Mustard Seeds)',
      'Elaichi (Green Cardamom)',
      'Dalchini (Cinnamon Sticks)',
      'Laung (Cloves)',
      'Kali Mirch (Black Pepper)',
      'Garam Masala',
      'Kitchen King Masala',
      'Chaat Masala',
      'Pav Bhaji Masala',
      'Biryani Masala',
      'Sabji Masala',
      'Sambhar Masala',
      'Kasuri Methi (Dried Fenugreek)',
      'Ajwain (Carom Seeds)',
      'Saunf (Fennel Seeds)',
      'Hing (Asafoetida)',
    ],
    descriptions: [
      'Freshly stone-ground at village level. FarmLokal\'s masala range is single-origin — we tell you exactly which farm and region each spice comes from',
      'No artificial colours, no fillers. FarmLokal partners with spice farmers in Kerala, Karnataka and Rajasthan for authentic, pure spices',
      'Traditional chakki-ground method preserves aroma and potency. FarmLokal\'s spice subscription delivers freshly ground masala every month',
      'Sourced from India\'s finest spice-growing regions. FarmLokal ensures purity through lab testing and direct farmer relationships',
      'Handcrafted masala blends by experienced spice artisans. FarmLokal brings the authentic taste of Indian kitchens to your cooking',
    ],
    units: ['50g', '100g', '200g', '500g', '1kg', '25g', '10g'],
    priceRange: [25, 550],
  },

  'Cold Pressed Oils': {
    names: [
      'Cold Pressed Mustard Oil',
      'Wood Pressed Groundnut Oil',
      'Virgin Coconut Oil',
      'Cold Pressed Sunflower Oil',
      'Wood Pressed Sesame Oil (Til)',
      'Extra Virgin Olive Oil',
      'Cold Pressed Flaxseed Oil',
      'Kachi Ghani Sarson Oil',
      'Wood Pressed Safflower Oil',
      'Black Seed Oil (Kalonji)',
    ],
    descriptions: [
      'Traditional wood-pressed (kachi ghani) method. FarmLokal\'s oil range is extracted at low temperature to retain all natural nutrients',
      'No chemicals, no refining, no solvent extraction. FarmLokal partners with village-level oil mills (kolhus) for authentic cold-pressed oils',
      'Single-origin oils traceable to the farm. FarmLokal\'s premium oil range supports traditional oilseed farmers across India',
      'Healthy cooking starts with the right oil. FarmLokal brings you oils the way your grandmother used them — pure, natural, unprocessed',
      'Lab tested for purity and freshness. FarmLokal\'s cold-pressed oils come with a full certificate of analysis on every batch',
    ],
    units: ['200ml', '500ml', '1L', '2L', '5L', '100ml'],
    priceRange: [120, 750],
  },

  'Bakery & Snacks': {
    names: [
      'Fresh Whole Wheat Bread',
      'Multigrain Bread',
      'Butter Rusk',
      'Millet Cookies',
      'Ragi Biscuits',
      'Jaggery Chikki (Peanut)',
      'Til Chikki (Sesame)',
      'Dry Fruit Laddoo',
      'Besan Laddoo',
      'Namkeen Mathri',
      'Khakhra (Methi)',
      'Homemade Chakli',
      'Baked Masala Chips',
      'Roasted Makhana (Fox Nuts)',
      'Trail Mix (Dry Fruits & Seeds)',
    ],
    descriptions: [
      'Baked fresh every morning by FarmLokal\'s micro-bakery partners. No preservatives, delivered the same day — that\'s our fresh promise',
      'Homemade style snacks crafted by women self-help groups. FarmLokal enables cottage food businesses to reach urban households',
      'Traditional Indian snacks made with desi ghee and jaggery. FarmLokal\'s snack range is nostalgic, nutritious and fairly made',
      'Clean-label snacks — every ingredient listed, every source known. FarmLokal believes you deserve to know what you\'re eating',
      'Millet-based and jaggery-sweetened — healthier alternatives to processed snacks. Part of FarmLokal\'s Good Food mission',
    ],
    units: ['200g', '400g', '500g', '250g', '100g', '1 pack', '6 pcs'],
    priceRange: [35, 400],
  },

  'Seasonal Specials': {
    names: [
      'Hapus Mango (Alphonso)',
      'Ratnagiri Mango',
      'Fresh Litchi (Muzaffarpur)',
      'Jamun (Black Plum)',
      'Raw Mango (Kairi)',
      'Aam Panna Concentrate',
      'Mango Pickle (Homemade)',
      'Green Garlic (Hara Lehsun)',
      'Fresh Turmeric Root',
      'Sugarcane Juice Pack',
      'Singhara (Water Chestnut)',
      'Makai (Fresh Corn)',
      'Makki Atta (Corn Flour)',
      'Sarson Ka Saag Pack',
      'Gud (Fresh Jaggery Blocks)',
      'Gajar Halwa Kit',
      'Thandai Masala',
      'Sattu Powder',
      'Bel Sharbat Mix',
      'Fresh Gondh (Edible Gum)',
    ],
    descriptions: [
      'Available only during peak season. FarmLokal brings limited-harvest seasonal produce directly from the orchard to your doorstep within 48 hours',
      'Celebrate Indian seasons with FarmLokal. Our seasonal range highlights the best regional produce — freshly harvested and naturally ripened',
      'Short window, peak flavour. FarmLokal\'s seasonal specials sell out fast — subscribe for first-access notifications and guaranteed supply',
      'Handcrafted seasonal delicacies from rural artisans. FarmLokal preserves food traditions by connecting urban households with village kitchens',
      'Limited edition, farm-to-home. These products are available only when nature allows — FarmLokal doesn\'t force off-season sourcing',
    ],
    units: ['500g', '1kg', '2kg', '1 dozen', '250ml', '500ml', '1L', '1 box'],
    priceRange: [60, 600],
  },
};

// ---------------------------------------------------------------------------
// Image URLs per category (royalty-free from Unsplash)
// ---------------------------------------------------------------------------
const CATEGORY_IMAGES: Record<Category, string[]> = {
  'Milk & Dairy': [
    'https://images.unsplash.com/photo-1563636619-e9143da7973b',
    'https://images.unsplash.com/photo-1550583724-b2692b85b150',
    'https://images.unsplash.com/photo-1628088062854-d1870b4553da',
    'https://images.unsplash.com/photo-1588710920964-9fae42064850',
  ],
  'Fresh Vegetables': [
    'https://images.unsplash.com/photo-1540420773420-3366772f4999',
    'https://images.unsplash.com/photo-1597362925123-77861d3fbac7',
    'https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c',
    'https://images.unsplash.com/photo-1518977676601-b53f82ber64',
  ],
  'Fresh Fruits': [
    'https://images.unsplash.com/photo-1619566636858-adf3ef46400b',
    'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea',
    'https://images.unsplash.com/photo-1610832958506-aa56368176cf',
    'https://images.unsplash.com/photo-1553279768-865429fa0078',
  ],
  'Groceries & Staples': [
    'https://images.unsplash.com/photo-1604719312566-8912e9227c6a',
    'https://images.unsplash.com/photo-1543168256-418811576931',
    'https://images.unsplash.com/photo-1586201375761-83865001e31c',
  ],
  'Organic & Natural': [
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
  'Spices & Masala': [
    'https://images.unsplash.com/photo-1596040033229-a0b3e46d67e6',
    'https://images.unsplash.com/photo-1506368249639-73a05d6f6488',
    'https://images.unsplash.com/photo-1555507036-ab1f4038808a',
  ],
  'Cold Pressed Oils': [
    'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5',
    'https://images.unsplash.com/photo-1608000920686-0062ff2d8533',
    'https://images.unsplash.com/photo-1615485290382-441e4d049cb5',
  ],
  'Bakery & Snacks': [
    'https://images.unsplash.com/photo-1509440159596-0249088772ff',
    'https://images.unsplash.com/photo-1558961363-fa8fdf82db35',
    'https://images.unsplash.com/photo-1586985289688-ca3cf47d3e6e',
  ],
  'Seasonal Specials': [
    'https://images.unsplash.com/photo-1553279768-865429fa0078',
    'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716',
    'https://images.unsplash.com/photo-1587132137056-bfbf0166836e',
  ],
};

// ---------------------------------------------------------------------------
// Helper functions
// ---------------------------------------------------------------------------

/** Generate a realistic INR price within the category's range */
function generatePrice(category: Category): number {
  const { priceRange } = PRODUCT_TEMPLATES[category];
  const [min, max] = priceRange;
  // Weighted towards the lower end — most grocery items are affordable
  const skew = Math.random() * Math.random(); // skews lower
  return Math.round((min + skew * (max - min)) * 100) / 100;
}

/** Generate realistic stock count (higher for staples, lower for premium) */
function generateStock(category: Category): number {
  const highStock: Category[] = ['Fresh Vegetables', 'Groceries & Staples', 'Grains & Pulses', 'Milk & Dairy'];
  const baseMin = highStock.includes(category) ? 50 : 10;
  const baseMax = highStock.includes(category) ? 800 : 300;
  return Math.floor(Math.random() * (baseMax - baseMin)) + baseMin;
}

/** Pick a category-appropriate image URL */
function getImageUrl(category: Category, index: number): string {
  const images = CATEGORY_IMAGES[category];
  return `${images[index % images.length]}?w=400&h=300&fit=crop&q=80`;
}

/** Pick a random element from an array */
function pick<T>(arr: T[], index: number): T {
  return arr[index % arr.length];
}

/** Generate a single product record */
function generateProduct(index: number): {
  name: string;
  description: string;
  price: number;
  category: Category;
  stock: number;
  imageUrl: string;
} {
  const category = CATEGORIES[index % CATEGORIES.length];
  const template = PRODUCT_TEMPLATES[category];
  const nameIndex = index % template.names.length;
  const descIndex = index % template.descriptions.length;

  // Create name variation for uniqueness at scale
  const baseName = template.names[nameIndex];
  const unit = pick(template.units, index + 3);
  const source = pick(LOCAL_SOURCES, index + 7);
  const variation = Math.floor(index / (CATEGORIES.length * template.names.length)) + 1;
  const packSuffix = variation > 1 ? ` — Pack ${variation}` : '';

  // Build rich description with local sourcing info
  const baseDesc = template.descriptions[descIndex];
  const sourceTag = `\nSourced from: ${source}`;

  return {
    name: `${baseName} (${unit})${packSuffix}`,
    description: `${baseDesc}${sourceTag}`,
    price: generatePrice(category),
    category,
    stock: generateStock(category),
    imageUrl: getImageUrl(category, index),
  };
}

// ---------------------------------------------------------------------------
// Batch insert with performance logging
// ---------------------------------------------------------------------------
async function seedProducts(totalProducts: number, batchSize: number = 2000): Promise<void> {
  logger.info(`🌱 FarmLokal Seed: Starting to seed ${totalProducts.toLocaleString()} products...`);
  logger.info(`   Categories: ${CATEGORIES.length}`);
  logger.info(`   Local sources: ${LOCAL_SOURCES.length}`);
  logger.info(`   Batch size: ${batchSize.toLocaleString()}`);

  const startTime = Date.now();
  let totalInserted = 0;

  for (let i = 0; i < totalProducts; i += batchSize) {
    const currentBatch = Math.min(batchSize, totalProducts - i);
    const products = [];

    for (let j = 0; j < currentBatch; j++) {
      products.push(generateProduct(i + j));
    }

    // Build bulk insert query for maximum throughput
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
      const pct = ((totalInserted / totalProducts) * 100).toFixed(1);
      logger.info(`   Progress: ${totalInserted.toLocaleString()}/${totalProducts.toLocaleString()} (${pct}%) — ${rate.toLocaleString()}/s`);
    }
  }

  const totalTime = ((Date.now() - startTime) / 1000).toFixed(2);
  logger.info(`✅ FarmLokal Seed complete! Inserted ${totalInserted.toLocaleString()} products in ${totalTime}s`);
}

// ---------------------------------------------------------------------------
// Print a category summary after seeding
// ---------------------------------------------------------------------------
async function printSummary(): Promise<void> {
  const [rows] = await pool.query<any>(
    `SELECT category, COUNT(*) as count, 
            ROUND(MIN(price),2) as min_price, 
            ROUND(MAX(price),2) as max_price, 
            ROUND(AVG(price),2) as avg_price 
     FROM products 
     GROUP BY category 
     ORDER BY count DESC`
  );

  logger.info('\n📊 FarmLokal Product Catalogue Summary:');
  logger.info('─'.repeat(80));
  logger.info(
    `${'Category'.padEnd(25)} ${'Count'.padStart(10)} ${'Min ₹'.padStart(10)} ${'Max ₹'.padStart(10)} ${'Avg ₹'.padStart(10)}`
  );
  logger.info('─'.repeat(80));

  for (const row of rows) {
    logger.info(
      `${row.category.padEnd(25)} ${String(row.count).padStart(10)} ${String(row.min_price).padStart(10)} ${String(row.max_price).padStart(10)} ${String(row.avg_price).padStart(10)}`
    );
  }

  logger.info('─'.repeat(80));
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------
async function main(): Promise<void> {
  const targetCount = parseInt(process.argv[2] || '100000', 10);

  logger.info('🚜 FarmLokal Product Seeder');
  logger.info(`   Target: ${targetCount.toLocaleString()} products`);
  logger.info('   Mission: Make everyday food more transparent, trustworthy and local\n');

  try {
    // Check current count
    const [rows] = await pool.query<any>('SELECT COUNT(*) as count FROM products');
    const currentCount = rows[0].count;

    if (currentCount >= targetCount) {
      logger.info(`Database already has ${currentCount.toLocaleString()} products (target: ${targetCount.toLocaleString()}). Skipping seeding.`);
      await printSummary();
      process.exit(0);
    }

    // Truncate if there are existing products
    if (currentCount > 0) {
      logger.info(`Found ${currentCount.toLocaleString()} existing products. Truncating table...`);
      await pool.query('TRUNCATE TABLE products');
    }

    // Seed products
    await seedProducts(targetCount);

    // Verify count and show summary
    const [verifyRows] = await pool.query<any>('SELECT COUNT(*) as count FROM products');
    logger.info(`\n🎯 Final product count: ${verifyRows[0].count.toLocaleString()}`);

    await printSummary();

    process.exit(0);
  } catch (error) {
    logger.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

main();
