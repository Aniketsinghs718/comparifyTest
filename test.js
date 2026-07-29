const scrapeBlinkit = require('./scrapers/blinkit');
const scrapeZepto = require('./scrapers/zepto');
const scrapeJioMart = require('./scrapers/jiomart');

function printUsage() {
  console.log('Usage: node test.js "<product>" <latitude> <longitude> <pincode>');
}

function formatPrice(price) {
  return `₹${price}`;
}

function printTable(items) {
  const headerPlatform = 'Platform';
  const headerPrice = 'Price';
  const headerName = 'Product Name';

  const platformWidth = Math.max(headerPlatform.length, ...items.map((i) => i.platform.length)) + 2;
  const priceWidth = Math.max(headerPrice.length, ...items.map((i) => formatPrice(i.price).length)) + 2;

  console.log(
    `${headerPlatform.padEnd(platformWidth)}${headerPrice.padEnd(priceWidth)}${headerName}`
  );
  console.log('-'.repeat(platformWidth + priceWidth + headerName.length + 10));

  for (const item of items) {
    console.log(
      `${item.platform.padEnd(platformWidth)}${formatPrice(item.price).padEnd(priceWidth)}${item.name}`
    );
  }
}

async function run() {
  const [, , query, latitude, longitude, pincode] = process.argv;

  if (!query || !latitude || !longitude || !pincode) {
    printUsage();
    process.exit(1);
  }

  const args = { query, latitude, longitude, pincode };

  const [blinkit, zepto, jiomart] = await Promise.all([
    scrapeBlinkit(args),
    scrapeZepto(args),
    scrapeJioMart(args)
  ]);

  const results = [...blinkit, ...zepto, ...jiomart].sort((a, b) => a.price - b.price);

  if (!results.length) {
    console.log('No results — check selectors or location settings');
    return;
  }

  printTable(results);

  const cheapest = results[0];
  console.log(
    `\n✅ Cheapest: ${cheapest.platform.toUpperCase()} — ${formatPrice(cheapest.price)} — ${cheapest.name}`
  );
}

run().catch((error) => {
  console.error(`[runner] failed: ${error.message}`);
  process.exit(1);
});
