const { chromium } = require("playwright");
const readline = require("readline");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function ask(question) {
    return new Promise(resolve => rl.question(question, resolve));
}

(async () => {

    const latitude = parseFloat(await ask("Latitude : "));
    const longitude = parseFloat(await ask("Longitude: "));
    const product = await ask("Product  : ");

    rl.close();

    const browser = await chromium.launch({
        headless: false,
        slowMo: 150
    });

    const context = await browser.newContext({

        permissions: ["geolocation"],

        geolocation: {
            latitude,
            longitude
        }

    });

    const page = await context.newPage();

    let apiCaptured = false;

    page.on("response", async (response) => {

        try {

            const url = response.url();

            if (
                url.includes("/v1/layout/search") &&
                response.status() === 200
            ) {

                apiCaptured = true;

                console.log("\n===============================");
                console.log("BLINKIT API FOUND");
                console.log("===============================\n");

                const json = await response.json();

                console.log(
                    JSON.stringify(json, null, 2)
                );

            }

        } catch (err) {

        }

    });

    console.log("Opening Blinkit...");

    await page.goto("https://blinkit.com", {
        waitUntil: "domcontentloaded"
    });

    console.log("Waiting for Detect My Location button...");

    await page.getByRole("button", {
        name: "Detect my location"
    }).click();

    console.log("Location selected.");

    await page.waitForTimeout(5000);

    const search = page.getByPlaceholder(
        "Search for atta dal and more"
    );

    await search.click();

    await search.fill(product);

    await search.press("Enter");

    console.log("Searching...");

    await page.waitForTimeout(8000);

    if (!apiCaptured) {

        console.log("\nNo API response captured.");

    }

    console.log("\nFinished.");

})();