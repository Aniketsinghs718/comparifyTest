const puppeteer = require("puppeteer");
const fs = require("fs");

(async () => {

    const browser = await puppeteer.launch({
        headless: false,
        defaultViewport: null,
        args: ["--start-maximized"]
    });

    const page = await browser.newPage();

    console.log("Opening Blinkit...");

    await page.goto("https://blinkit.com", {
        waitUntil: "networkidle2"
    });

    console.log("\n====================================");
    console.log("MANUAL STEP");
    console.log("====================================");
    console.log("1. Select your location.");
    console.log("2. Wait until Blinkit homepage opens.");
    console.log("3. Press ENTER here in terminal.");
    console.log("====================================\n");

    process.stdin.resume();

    await new Promise(resolve => {
        process.stdin.once("data", resolve);
    });

    const cookies = await page.cookies();

    fs.writeFileSync(
        "cookies.json",
        JSON.stringify(cookies, null, 2)
    );

    console.log("\n✅ Cookies saved to cookies.json");

    await browser.close();

})();