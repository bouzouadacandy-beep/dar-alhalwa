import puppeteer from "puppeteer-core";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.goto("http://127.0.0.1:8099/", { waitUntil: "networkidle0" });
await page.evaluate(() => document.fonts.ready);
await sleep(600);
const boxes = await page.evaluate(() => {
  const g = (sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return { top: Math.round(r.top + scrollY), height: Math.round(r.height) }; };
  return { header: g(".site-header"), hero: g(".hero"), card: g('[data-product="briouat-louz"]'), contact: g("#contact"), footer: g(".site-footer") };
});
console.log(JSON.stringify(boxes));
await browser.close();
