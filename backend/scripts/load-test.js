/**
 * Load Testing Script for FarmLokal API
 * 
 * This script tests the performance of product listing API
 * Target: P95 response time < 200ms
 * 
 * Usage:
 *   npm install -g autocannon
 *   node scripts/load-test.js
 */

const autocannon = require('autocannon');

const API_URL = process.env.API_URL || 'http://localhost:3001';

// Test configurations
const tests = [
  {
    name: 'Product Listing - No Cache',
    url: `${API_URL}/api/products?limit=20&sortBy=price&sortOrder=asc`,
    connections: 10,
    duration: 30,
  },
  {
    name: 'Product Listing - With Filters',
    url: `${API_URL}/api/products?limit=20&category=Fresh%20Vegetables&minPrice=20&maxPrice=200`,
    connections: 10,
    duration: 30,
  },
  {
    name: 'Product Listing - Search',
    url: `${API_URL}/api/products?limit=20&search=milk`,
    connections: 10,
    duration: 30,
  },
  {
    name: 'Product Listing - High Load',
    url: `${API_URL}/api/products?limit=20`,
    connections: 50,
    duration: 30,
  },
  {
    name: 'Get Single Product',
    url: `${API_URL}/api/products/1`,
    connections: 20,
    duration: 30,
  },
  {
    name: 'Categories Endpoint',
    url: `${API_URL}/api/products/categories`,
    connections: 20,
    duration: 30,
  },
];

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
};

function formatResults(result) {
  const { name, latency, requests, throughput, errors } = result;
  
  console.log(`\n${colors.bright}${colors.cyan}${'='.repeat(60)}${colors.reset}`);
  console.log(`${colors.bright}Test: ${name}${colors.reset}`);
  console.log(`${colors.cyan}${'='.repeat(60)}${colors.reset}\n`);
  
  // Latency stats
  console.log(`${colors.bright}Latency:${colors.reset}`);
  console.log(`  Mean:   ${latency.mean.toFixed(2)}ms`);
  console.log(`  Median: ${latency.p50.toFixed(2)}ms`);
  console.log(`  P95:    ${colors.bright}${latency.p95 < 200 ? colors.green : colors.red}${latency.p95.toFixed(2)}ms${colors.reset} ${latency.p95 < 200 ? '✓' : '✗'}`);
  console.log(`  P99:    ${latency.p99.toFixed(2)}ms`);
  console.log(`  Max:    ${latency.max.toFixed(2)}ms\n`);
  
  // Throughput
  console.log(`${colors.bright}Throughput:${colors.reset}`);
  console.log(`  Requests/sec:  ${requests.mean.toFixed(0)}`);
  console.log(`  Total:         ${requests.total}`);
  console.log(`  Bytes/sec:     ${(throughput.mean / 1024 / 1024).toFixed(2)} MB\n`);

  // Errors
  if (errors > 0) {
    console.log(`${colors.red}${colors.bright}Errors: ${errors}${colors.reset}\n`);
  } else {
    console.log(`${colors.green}${colors.bright}No Errors ✓${colors.reset}\n`);
  }

  return latency.p95 < 200;
}

async function runTest(test) {
  return new Promise((resolve) => {
    const instance = autocannon({
      url: test.url,
      connections: test.connections,
      duration: test.duration,
      pipelining: 1,
      bailout: 1000, // Stop on 1000 errors
    });

    autocannon.track(instance);

    instance.on('done', (result) => {
      const passed = formatResults({
        name: test.name,
        latency: result.latency,
        requests: result.requests,
        throughput: result.throughput,
        errors: result.errors,
      });
      resolve(passed);
    });
  });
}

async function runAllTests() {
  console.log(`${colors.bright}${colors.cyan}`);
  console.log('╔════════════════════════════════════════════════╗');
  console.log('║     FarmLokal API Load Testing Suite          ║');
  console.log('║     Target: P95 < 200ms                        ║');
  console.log('╚════════════════════════════════════════════════╝');
  console.log(colors.reset);
  console.log(`\n${colors.yellow}Testing API: ${API_URL}${colors.reset}`);
  console.log(`Starting in 3 seconds...\n`);
  
  await new Promise(resolve => setTimeout(resolve, 3000));

  const results = [];
  
  for (const test of tests) {
    console.log(`${colors.yellow}Starting: ${test.name}...${colors.reset}`);
    const passed = await runTest(test);
    results.push({ name: test.name, passed });
    
    // Wait between tests
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  // Summary
  console.log(`\n${colors.bright}${colors.cyan}${'='.repeat(60)}${colors.reset}`);
  console.log(`${colors.bright}Summary${colors.reset}`);
  console.log(`${colors.cyan}${'='.repeat(60)}${colors.reset}\n`);
  
  const passedCount = results.filter(r => r.passed).length;
  const totalCount = results.length;
  
  results.forEach(({ name, passed }) => {
    const status = passed 
      ? `${colors.green}✓ PASSED${colors.reset}` 
      : `${colors.red}✗ FAILED${colors.reset}`;
    console.log(`  ${status} - ${name}`);
  });
  
  console.log(`\n${colors.bright}Pass Rate: ${passedCount}/${totalCount} (${((passedCount/totalCount)*100).toFixed(1)}%)${colors.reset}\n`);
  
  if (passedCount === totalCount) {
    console.log(`${colors.green}${colors.bright}All tests passed! 🎉${colors.reset}\n`);
  } else {
    console.log(`${colors.yellow}${colors.bright}Some tests did not meet P95 < 200ms target${colors.reset}\n`);
    console.log(`${colors.yellow}Consider:${colors.reset}`);
    console.log(`  - Checking Redis cache configuration`);
    console.log(`  - Reviewing database indexes`);
    console.log(`  - Adjusting connection pool size`);
    console.log(`  - Scaling Redis/MySQL resources\n`);
  }
}

// Run tests
runAllTests().catch(err => {
  console.error(`${colors.red}Error running tests:${colors.reset}`, err);
  process.exit(1);
});
