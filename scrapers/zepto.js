const { launchBrowser, createPage } = require('../browser');

// If this breaks: open Zepto in non-headless mode, search a product, inspect a product card,
// then update these selectors to the current DOM (prefer data-testid/data-test-id values).
const SELECTORS = {
  searchInput: '[data-testid="search-input"], [data-testid*="search"], input[type="search"]',
  productCard: '[data-testid*="product-card"], [data-test-id*="product-card"], [data-testid*="product-tile"]',
  productName: '[data-testid*="product-name"], h2, h3',
  productPrice: '[data-testid*="price"], [aria-label*="₹"], .price'
};

function parsePrice(value) {
  const number = Number(String(value || '').replace(/[^\d.]/g, ''));
  return Number.isFinite(number) && number > 0 ? number : null;
}

async function scrapeZepto({ query, latitude, longitude }) {
  let browser;

  try {
    browser = await launchBrowser();
    const page = await createPage(browser);

    await page.browserContext().overridePermissions('https://www.zeptonow.com', ['geolocation']);
    await page.setGeolocation({ latitude: Number(latitude), longitude: Number(longitude) });

    await page.goto('https://www.zeptonow.com', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForSelector(SELECTORS.searchInput, { timeout: 15000 });
    await page.click(SELECTORS.searchInput);
    await page.keyboard.type(query);
    await page.keyboard.press('Enter');

<<<<<<< HEAD
await new Promise(resolve => setTimeout(resolve, 2000));
=======
    await page.waitForTimeout(2500);

>>>>>>> c6e9bfa9fdedd940d07279de17efdc2e2fb82ac3
    const products = await page.$$eval(SELECTORS.productCard, (cards, selectors) => {
      return cards.slice(0, 20).map((card) => {
        const nameEl = card.querySelector(selectors.productName);
        const priceEl = card.querySelector(selectors.productPrice);
        return {
          name: nameEl ? nameEl.textContent.trim() : '',
          priceText: priceEl ? priceEl.textContent.trim() : ''
        };
      });
    }, SELECTORS);

    return products
      .map((item) => ({
        platform: 'zepto',
        name: item.name,
        price: parsePrice(item.priceText)
      }))
      .filter((item) => item.name && item.price !== null);
  } catch (error) {
    console.error(`[zepto] failed: ${error.message}`);
    return [];
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

module.exports = scrapeZepto;
