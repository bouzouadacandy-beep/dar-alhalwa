import puppeteer from "puppeteer-core";
import fs from "node:fs";

const URL_PREVIEW = fs.readFileSync("/tmp/preview-url.txt", "utf8").trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"],
});

async function shot(width, height, name, fullPage) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1, isMobile: width < 500, hasTouch: width < 500 });
  await page.goto(URL_PREVIEW, { waitUntil: "networkidle2", timeout: 60000 });
  await sleep(5000);
  // wait for the shop frame content
  for (const f of page.frames()) {
    try {
      await f.evaluate(() => document.fonts.ready);
      const n = await f.evaluate(() => document.querySelectorAll(".card").length);
      if (n > 0) console.log(name, "cards", n);
    } catch (e) {}
  }
  // scroll through so lazy images load
  await page.evaluate(async () => {
    const step = 500;
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y < h; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 90));
    }
    window.scrollTo(0, 0);
  });
  await sleep(2500);
  await page.screenshot({ path: `/tmp/shots/${name}.png`, fullPage });
  const dims = await page.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
  console.log(name, JSON.stringify(dims));
  await page.close();
}

await shot(390, 844, "preview-390-full", true);
await shot(1280, 900, "preview-1280-top", false);
await browser.close();
console.log("DONE");
