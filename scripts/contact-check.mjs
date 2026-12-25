import puppeteer from "puppeteer-core";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.goto("http://127.0.0.1:8099/", { waitUntil: "networkidle0" });
await page.evaluate(() => document.fonts.ready);
await sleep(600);

const audit = () => page.evaluate(() => {
  const txt = document.body.innerText;
  const wa = [...document.querySelectorAll("[href]")].map(a => a.getAttribute("href")).filter(h => h && (h.includes("wa.me") || h.startsWith("tel:")));
  const shown = [...document.querySelectorAll("*")].filter(el => {
    const s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden" || s.opacity === "0") return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && /676047175/.test(el.textContent) && el.children.length === 0;
  }).length;
  return {
    hasNumberText: txt.includes("676047175") || txt.includes("0676047175"),
    phoneVisibleNodes: shown,
    waOrTelHrefs: wa.length,
    waHrefSample: wa.slice(0, 3),
    openButtons: document.querySelectorAll("[data-contact-open]").length,
    visibleOpenButtons: [...document.querySelectorAll("[data-contact-open]")].filter(b => b.offsetParent !== null).length,
    liveBlocksVisible: [...document.querySelectorAll("[data-contact-live]")].filter(b => b.offsetParent !== null).length,
    sessionFlag: sessionStorage.getItem("halawiyat-contact-v1"),
  };
});

console.log("BEFORE", JSON.stringify(await audit()));
await page.screenshot({ path: "/tmp/shots/contact-before-390.png", fullPage: true });

// press the header button
await page.click(".site-header [data-contact-open]");
await sleep(500);
console.log("AFTER", JSON.stringify(await audit()));
await page.screenshot({ path: "/tmp/shots/contact-after-390.png", fullPage: true });

// reload: must stay revealed for the session
await page.reload({ waitUntil: "networkidle0" });
await sleep(400);
console.log("RELOAD", JSON.stringify(await audit()));

// cart order button: fresh session, add item, fill form, press -> must open wa + reveal
await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
await page.reload({ waitUntil: "networkidle0" });
await sleep(400);
console.log("FRESH", JSON.stringify(await audit()));
await page.evaluate(() => {
  const card = document.querySelector('[data-product="fekkas"]');
  card.querySelector("[data-add]").click();
});
await sleep(300);
await page.click("#cartbar");
await sleep(400);
await page.evaluate(() => {
  const set = (id, v) => { const el = document.querySelector(id); el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); };
  set("#f-name", "أحمد"); set("#f-phone", "0612345678"); set("#f-city", "سلا"); set("#f-address", "حي السلام زنقة 5 رقم 12");
});
const popupPromise = new Promise((res) => page.once("popup", async (p) => { res(p.url()); }));
await page.click("#send-wa");
const popupUrl = await Promise.race([popupPromise, sleep(4000).then(() => "NO_POPUP")]);
console.log("ORDER_POPUP", decodeURIComponent(String(popupUrl)).slice(0, 300));
await sleep(300);
console.log("AFTER_ORDER", JSON.stringify(await audit()));
await browser.close();
console.log("DONE");
