import puppeteer from "puppeteer-core";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.goto("http://127.0.0.1:8099/", { waitUntil: "networkidle0" });
await page.evaluate(() => document.fonts.ready);
await page.evaluate(async () => {
  document.querySelectorAll("img").forEach((i) => { i.loading = "eager"; });
  await new Promise((r) => setTimeout(r, 200));
  window.scrollTo(0, document.body.scrollHeight);
  await new Promise((r) => setTimeout(r, 900));
  window.scrollTo(0, 0);
  await Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; })));
});
await sleep(700);

const audit = () => page.evaluate(() => {
  const txt = document.body.innerText;
  const links = [...document.querySelectorAll("[href]")].map((a) => a.getAttribute("href")).filter((h) => h && (h.includes("wa.me") || h.startsWith("tel:")));
  return { numberInText: /676047175/.test(txt), waOrTelLinks: links.length, openVisible: [...document.querySelectorAll("[data-contact-open]")].filter((b) => b.offsetParent !== null).length };
});

await page.evaluate(() => { document.querySelector(".site-header").style.position = "static"; });
await sleep(200);
await page.screenshot({ path: "/tmp/shots/contact-before-390.png", fullPage: true });
await page.evaluate(() => { document.querySelector(".site-header").style.position = ""; });
console.log("BEFORE", JSON.stringify(await audit()));

// cart sheet, before any press
await page.evaluate(() => document.querySelector('[data-product="fekkas"] [data-add]').click());
await sleep(250);
await page.click("#cartbar");
await sleep(450);
await page.screenshot({ path: "/tmp/shots/sheet-before-390.png" });
await page.evaluate(() => document.querySelector(".sheet__close").click());
await sleep(300);

// press «تواصل معانا» in the header
await page.click(".site-header [data-contact-open]");
await sleep(500);
await page.evaluate(() => { document.querySelector(".site-header").style.position = "static"; });
await sleep(200);
await page.screenshot({ path: "/tmp/shots/contact-after-390.png", fullPage: true });
await page.evaluate(() => { document.querySelector(".site-header").style.position = ""; });
console.log("AFTER", JSON.stringify(await audit()));

await page.click("#cartbar");
await sleep(450);
await page.screenshot({ path: "/tmp/shots/sheet-after-390.png" });
await browser.close();
console.log("DONE");
