import puppeteer from "puppeteer-core";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox","--disable-dev-shm-usage"] });
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p.goto("http://127.0.0.1:8099/", { waitUntil: "networkidle0" });
await sleep(500);
await p.screenshot({ path: "/tmp/shots/diag-top.png" });
const info = await p.evaluate(() => {
  const h = document.querySelector(".site-header");
  const cs = getComputedStyle(h);
  const brand = document.querySelector(".brand");
  const bb = brand.getBoundingClientRect();
  const hb = h.getBoundingClientRect();
  return { headerPos: cs.position, headerTop: cs.top, headerHeight: hb.height, headerBg: cs.backgroundColor, headerDisplay: cs.display,
    brandText: brand.innerText, brandRect: { x: Math.round(bb.x), y: Math.round(bb.y), w: Math.round(bb.width), h: Math.round(bb.height) },
    htmlClass: document.documentElement.className, bodyClass: document.body.className,
    btn: (() => { const el = document.querySelector(".site-header [data-contact-open]"); const r = el.getBoundingClientRect(); const c = getComputedStyle(el); return { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y), display: c.display, color: c.color, hidden: el.hidden }; })() };
});
console.log(JSON.stringify(info, null, 1));
await b.close();
