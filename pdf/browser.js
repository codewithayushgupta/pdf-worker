import puppeteer from "puppeteer";

let browser = null;
let launchPromise = null;

export async function getBrowser() {
  // Reuse the browser only if it is still connected
  if (browser && browser.isConnected()) {
    return browser;
  }

  // Clear a disconnected browser
  browser = null;

  // Prevent multiple simultaneous Chromium launches
  if (!launchPromise) {
    launchPromise = (async () => {
      const launchedBrowser = await puppeteer.launch({
        executablePath:
          process.env.CHROME_PATH || "/usr/bin/chromium-browser",
        headless: true,
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-gpu",
          "--no-zygote",
        ],
      });

      browser = launchedBrowser;

      // Clear the cached instance when Chromium disconnects
      launchedBrowser.on("disconnected", () => {
        if (browser === launchedBrowser) {
          browser = null;
        }

        console.error("❌ Chromium browser disconnected");
      });

      console.log("✅ Chromium browser launched");

      return launchedBrowser;
    })().finally(() => {
      launchPromise = null;
    });
  }

  return launchPromise;
}