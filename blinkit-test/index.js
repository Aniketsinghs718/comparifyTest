const puppeteer = require("puppeteer");
const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

(async () => {
  const pincode = await ask("Enter Pincode : ");
  const product = await ask("Enter Product  : ");

  rl.close();

  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    args: ["--start-maximized"],
  });

  const page = await browser.newPage();

  await page.goto("https://blinkit.com", {
    waitUntil: "networkidle2",
  });

  console.log("Blinkit Opened");

  // Wait for location search box
  await page.waitForSelector('input[name="select-locality"]', {
    timeout: 30000,
  });

  console.log("Location Box Found");

  // Type pincode
  await page.click('input[name="select-locality"]');

  await page.keyboard.type(pincode, {
    delay: 100,
  });

  console.log("Waiting for suggestions...");

await new Promise(resolve => setTimeout(resolve, 3000));
  // Click first suggestion
  const clicked = await page.evaluate(() => {
    const suggestions = document.querySelectorAll('[role="button"]');

    for (const item of suggestions) {
      if (item.innerText.length > 0) {
        item.click();
        return true;
      }
    }

    return false;
  });

  if (!clicked) {
    console.log("Couldn't select location automatically.");
    console.log("Please select it manually.");
    process.stdin.resume();

    await new Promise((resolve) => {
      process.stdin.once("data", resolve);
    });
  }

  console.log("Location Selected");

  await new Promise(resolve => setTimeout(resolve, 4000));

  // Search product

  await page.waitForSelector(
    'input[placeholder="Search for atta dal and more"]',
  );

  await page.click('input[placeholder="Search for atta dal and more"]');

  await page.keyboard.type(product, {
    delay: 80,
  });

  await page.keyboard.press("Enter");

  console.log("Searching...");

  await new Promise(resolve => setTimeout(resolve, 5000));

  const products = await page.evaluate(() => {
    const cards = document.querySelectorAll(
      "div[id][tabindex='0'][role='button']",
    );

    const result = [];

    cards.forEach((card) => {
      const text = card.innerText.trim();

      if (!text.includes("₹")) return;

      const lines = text
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean);

      let discount = "";
      let delivery = "";
      let name = "";
      let quantity = "";
      let price = "";
      let mrp = "";

      const prices = lines.filter((x) => x.startsWith("₹"));

      if (prices.length > 0) price = prices[0].replace(/[₹,]/g, "");

      if (prices.length > 1) mrp = prices[1].replace(/[₹,]/g, "");

      for (const line of lines) {
        if (
          line.includes("g") ||
          line.includes("kg") ||
          line.includes("ml") ||
          line.includes("ltr")
        ) {
          quantity = line;
          break;
        }
      }

      if (lines[0]?.includes("%")) discount = lines[0];

      if (lines[1]?.toUpperCase().includes("MINS")) delivery = lines[1];

      const index = lines.indexOf(quantity);

      if (index > 0) name = lines[index - 1];

      result.push({
        name,
        quantity,
        price: Number(price),
        mrp: mrp ? Number(mrp) : null,
        discount,
        delivery,
        store: "Blinkit",
      });
    });

    return result;
  });

  console.clear();

  console.log(JSON.stringify(products, null, 2));

  console.log("\nTotal Products :", products.length);

  // Keep browser open
  // await browser.close();
})();
