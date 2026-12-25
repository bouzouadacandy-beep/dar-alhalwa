import puppeteer from "puppeteer-core";
import fs from "node:fs";
const PREVIEW = fs.readFileSync("/tmp/pv6.txt", "utf8").trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });

async function shot(url, width, height, name, hideShell) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1, isMobile: width < 500, hasTouch: width < 500 });
  await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
  await sleep(4500);
  if (hideShell) {
    await page.evaluate(() => {
      for (const el of document.querySelectorAll("body *")) {
        if (el.tagName === "IFRAME") continue;
        const cs = getComputedStyle(el);
        if (cs.position === "fixed" || cs.position === "sticky") el.style.display = "none";
      }
    });
  }
  await sleep(600);
  await page.screenshot({ path: `/tmp/shots/${name}.png` });
  const info = await page.evaluate(() => {
    const f = document.querySelector("iframe");
    const d = f && f.contentDocument;
    const img = d && d.querySelector(".hero__img");
    return { src: img ? img.getAttribute("src") : null, natural: img ? img.naturalWidth + "x" + img.naturalHeight : null, shown: img ? Math.round(img.getBoundingClientRect().width) + "x" + Math.round(img.getBoundingClientRect().height) : null };
  }).catch(() => ({}));
  console.log(name, JSON.stringify(info));
  await page.close();
}

await shot("http://127.0.0.1:8099/", 390, 844, "static-390-hero", false);
await shot("http://127.0.0.1:8099/", 1280, 900, "static-1280-hero", false);
await shot(PREVIEW, 390, 844, "preview-390-hero", true);
await shot(PREVIEW, 1280, 900, "preview-1280-hero", true);
await browser.close();
console.log("DONE");
