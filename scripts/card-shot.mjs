import puppeteer from "puppeteer-core";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
for (const [w, h, name] of [[390, 844, "card-390"], [1280, 900, "card-1280"]]) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: w < 500, hasTouch: w < 500 });
  await page.goto("http://127.0.0.1:8099/", { waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  const el = await page.$('[data-product="almond-sweets"]');
  await el.scrollIntoView();
  await sleep(900);
  await el.screenshot({ path: `/tmp/shots/${name}.png` });
  const box = await el.boundingBox();
  console.log(name, JSON.stringify(box));
  await page.close();
}
await browser.close();
console.log("DONE");
