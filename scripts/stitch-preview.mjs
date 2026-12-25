import puppeteer from "puppeteer-core";
import fs from "node:fs";
const U = fs.readFileSync("/tmp/preview-url.txt", "utf8").trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await page.goto(U, { waitUntil: "networkidle2", timeout: 60000 });
await sleep(5000);
for (const f of page.frames()) { try { await f.evaluate(() => document.fonts.ready); } catch (e) {} }
await page.evaluate(() => {
  for (const el of document.querySelectorAll("body *")) {
    if (el.tagName === "IFRAME") continue;
    const cs = getComputedStyle(el);
    if (cs.position === "fixed" || cs.position === "sticky") el.style.display = "none";
  }
});
await sleep(300);
const H = await page.evaluate(() => document.documentElement.scrollHeight);
const step = 800;
let i = 0;
for (let y = 0; y < H; y += step) {
  await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await sleep(450);
  await page.screenshot({ path: `/tmp/shots/seg-${String(i).padStart(2, "0")}.png` });
  i++;
}
console.log("segments", i, "height", H);
await browser.close();
