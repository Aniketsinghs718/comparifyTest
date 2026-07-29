// blinkit-only.js
//
// ONE JOB: search a product on Blinkit and print name+price for each result.
// Nothing else. Get this working before touching Zepto/JioMart again.
//
// Usage:
//   node blinkit-only.js "oil" 19.105934317552787 73.00726093120836
//
// DEBUG MODE: set DEBUG = true below. This will:
//   - run with a visible browser window (not headless)
//   - take a screenshot after every major step into ./debug/
//   - print page title + URL after every navigation
//   - pause 30 seconds before closing so you can inspect manually
//
// Walk through the screenshots in ./debug/ in order (01, 02, 03...) any
// time this fails — the screenshot right before the failure tells you
// exactly what the browser was actually looking at, which is 10x faster
// than guessing from error text alone.

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const DEBUG = true;
const DEBUG_DIR = path.join(__dirname, 'debug');

if (DEBUG && !fs.existsSync(DEBUG_DIR)) fs.mkdirSync(DEBUG_DIR);

let stepCounter = 0;
async function debugStep(page, label) {
  if (!DEBUG) return;
  stepCounter += 1;
  const filename = `${String(stepCounter).padStart(2, '0')}-${label}.png`;
  await page.screenshot({ path: path.join(DEBUG_DIR, filename), fullPage: true }).catch(() => {});
  console.log(`[debug] step ${stepCounter} (${label}) — url: ${page.url()} — title: ${await page.title().catch(() => '?')}`);
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const [, , query, lat, lng] = process.argv;
  if (!query) {
    console.error('Usage: node blinkit-only.js "<product>" <latitude> <longitude>');
    process.exit(1);
  }

  const browser = await puppeteer.launch({
    headless: !DEBUG, // visible window when debugging
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1366,900'],
  });

  const page = await browser.newPage();
  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
  );
  await page.setViewport({ width: 1366, height: 900 });

  try {
    console.log('Step 1: loading blinkit.com ...');
    await page.goto('https://blinkit.com', { waitUntil: 'networkidle2', timeout: 30000 });
    await debugStep(page, 'homepage-loaded');

    if (lat && lng) {
      console.log('Step 2: setting geolocation ...');
      const context = browser.defaultBrowserContext();
      await context.overridePermissions('https://blinkit.com', ['geolocation']);
      await page.setGeolocation({ latitude: parseFloat(lat), longitude: parseFloat(lng) });
      await page.reload({ waitUntil: 'networkidle2', timeout: 30000 });
      await wait(1500);
      await debugStep(page, 'after-geolocation-reload');
    }

    // Check whether a location-selection popup/modal is blocking the page.
    // We don't know its exact selector yet — this just checks visually via screenshot.
    console.log('Step 3: checking for location prompt (see screenshot 03) ...');
    await wait(1500);
    await debugStep(page, 'checking-location-prompt');

    console.log('Step 4: searching via URL ...');
    const searchUrl = `https://blinkit.com/s/?q=${encodeURIComponent(query)}`;
    await page.goto(searchUrl, { waitUntil: 'networkidle2', timeout: 30000 });
    await wait(2000);
    await debugStep(page, 'search-results-page');

    // Dump the raw page HTML to a file so we can grep it for product data
    // even if our SELECTORS are wrong. This is the most reliable debug tool.
    const html = await page.content();
    fs.writeFileSync(path.join(DEBUG_DIR, 'search-page.html'), html);
    console.log(`Saved full page HTML to ${path.join(DEBUG_DIR, 'search-page.html')} — open it and search (Ctrl+F) for the product name you searched, e.g. "oil", to find the real container/class names around it.`);

    // Also check: did the page redirect somewhere unexpected (e.g. back to
    // homepage because location wasn't set, or to a "select location" page)?
    console.log(`Final URL: ${page.url()}`);

    if (DEBUG) {
      console.log('\nDEBUG MODE: browser will stay open for 30 seconds — inspect it manually now.');
      await wait(30000);
    }
  } catch (err) {
    console.error('FAILED at step', stepCounter, ':', err.message);
    await debugStep(page, 'error-state');
  } finally {
    await browser.close();
  }
}

main();

