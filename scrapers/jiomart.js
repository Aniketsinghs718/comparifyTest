const { launchBrowser, createPage } = require('../browser');

// If this breaks: open JioMart in non-headless mode, set pincode, search a product,
// inspect a product card, then update these selectors to the current DOM (prefer data-testid/data-test-id values).
const SELECTORS = {
  locationInput: '[data-testid*="pincode"], [data-testid*="location"] input, input[placeholder*="pincode" i], input[placeholder*="PIN" i]',
  locationSubmit: '[data-testid*="location-apply"], [data-testid*="apply"], button[type="submit"]',
  searchInput: '[data-testid*="search"], input[type="search"], input[placeholder*="Search" i]',
  productCard: '[data-testid*="product-card"], [data-test-id*="product-card"], [data-testid*="product-tile"]',
  productName: '[data-testid*="product-name"], h2, h3',
  productPrice: '[data-testid*="price"], [aria-label*="₹"], .price'
};

function parsePrice(value) {
  const number = Number(String(value || '').replace(/[^\d.]/g, ''));
  return Number.isFinite(number) && number > 0 ? number : null;
}

async function scrapeJioMart({ query, pincode }) {
  let browser;

  try {
    browser = await launchBrowser();
    const page = await createPage(browser);

    await page.goto('https://www.jiomart.com', { waitUntil: 'domcontentloaded', timeout: 45000 });

    const locationInput = await page.$(SELECTORS.locationInput);
    if (locationInput) {
      await locationInput.click({ clickCount: 3 });
      await locationInput.type(String(pincode));

      const submitButton = await page.$(SELECTORS.locationSubmit);
      if (submitButton) {
        await submitButton.click();
      } else {
        await page.keyboard.press('Enter');
      }

<<<<<<< HEAD
await new Promise(resolve => setTimeout(resolve, 2000));    }
=======
      await page.waitForTimeout(1500);
    }
>>>>>>> c6e9bfa9fdedd940d07279de17efdc2e2fb82ac3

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
        platform: 'jiomart',
        name: item.name,
        price: parsePrice(item.priceText)
      }))
      .filter((item) => item.name && item.price !== null);
  } catch (error) {
    console.error(`[jiomart] failed: ${error.message}`);
    return [];
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

module.exports = scrapeJioMart;
