import puppeteer from "puppeteer-core";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox","--disable-dev-shm-usage"] });
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const url = "https://bouzouadacandy-beep.github.io/dar-alhalwa/?v=" + Date.now();
const resp = await p.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
console.log("status", resp.status(), p.url());
await p.evaluate(async () => {
  document.querySelectorAll("img").forEach(i => { i.loading = "eager"; });
  window.scrollTo(0, document.body.scrollHeight);
  await new Promise(r => setTimeout(r, 1200));
  window.scrollTo(0, 0);
  await Promise.all([...document.images].filter(i => !i.complete).map(i => new Promise(r => { i.onload = i.onerror = r; })));
});
await sleep(800);
for (const [id, name] of [["bastilla-hout","card-hout-390"],["bastilla-louz","card-louz-390"],["fekkas","card-fekkas-390"]]) {
  const el = await p.$(`[data-product="${id}"]`);
  await el.scrollIntoView();
  await sleep(700);
  await el.screenshot({ path: `/tmp/shots/${name}.png` });
  const src = await p.$eval(`[data-product="${id}"] img`, i => i.currentSrc);
  console.log(name, src.split("/").slice(-1)[0]);
}
const audit = await p.evaluate(() => ({ number: /676047175/.test(document.body.innerText), contact: document.querySelectorAll("[data-contact-open]").length }));
console.log(JSON.stringify(audit));
await b.close();
