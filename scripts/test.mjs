const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
import puppeteer from "puppeteer-core";

const BASE = process.env.BASE || "http://127.0.0.1:8099/";
const OUT = "/tmp/shots";

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none", "--lang=ar"],
});

async function shoot(page, name, fullPage = true) {
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage });
  console.log("shot", name);
}

const page = await browser.newPage();
page.on("console", (m) => {
  if (m.type() === "error") console.log("PAGE ERROR:", m.text());
});
page.on("pageerror", (e) => console.log("PAGE EXCEPTION:", e.message));

await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.goto(BASE, { waitUntil: "networkidle0" });
await page.evaluate(() => document.fonts.ready);

// fonts actually used?
const fonts = await page.evaluate(() => {
  const h1 = document.querySelector(".hero__title");
  return {
    h1Font: getComputedStyle(h1).fontFamily,
    loaded: [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family + " " + f.weight),
    cards: document.querySelectorAll(".card").length,
  };
});
console.log("FONTS:", JSON.stringify(fonts));

await shoot(page, "m390-full");

// hero + first cards close up
await page.evaluate(() => window.scrollTo(0, 0));
await shoot(page, "m390-hero", false);

await page.evaluate(() => { const el=document.getElementById("products"); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70); });
await sleep(250);
await shoot(page, "m390-products", false);
await page.evaluate(() => window.scrollTo(0, 0));
await sleep(150);

// add two items, check cart
const addBtns = await page.$$("[data-add]");
await addBtns[0].click();
await page.evaluate(() => document.querySelectorAll("[data-product]")[3].querySelector("[data-add]").click());
await sleep(300);

const barState = await page.evaluate(() => ({
  barHidden: document.getElementById("cartbar").hidden,
  count: document.getElementById("cart-count").textContent,
  total: document.getElementById("cart-total").textContent,
  label: document.querySelector(".cartbar__label").textContent,
}));
console.log("CARTBAR:", JSON.stringify(barState));

// bump qty on the first card before adding again
await page.evaluate(() => {
  const card = document.querySelector('[data-product="fekkas"]');
  card.querySelector('.qty__btn[data-step="1"]').click();
  card.querySelector('[data-add]').click();
});
await sleep(200);

// open sheet
await page.click("#cartbar");
await sleep(300);
const sheetState = await page.evaluate(() => ({
  open: !document.getElementById("sheet").hidden,
  lines: [...document.querySelectorAll(".line")].map((l) => l.innerText.replace(/\n/g, " | ")),
  total: document.getElementById("sheet-total").textContent,
  waBefore: document.getElementById("send-wa").href.slice(0, 60),
}));
console.log("SHEET:", JSON.stringify(sheetState, null, 1));

// try sending empty form -> should block and show errors
await page.click("#send-wa");
await sleep(200);
const validation = await page.evaluate(() => ({
  url: location.href,
  errName: !document.getElementById("e-name").hidden,
  errPhone: !document.getElementById("e-phone").hidden,
  focused: document.activeElement && document.activeElement.id,
}));
console.log("VALIDATION:", JSON.stringify(validation));

// fill the form
await page.type("#f-name", "عبدو العلمي");
await page.type("#f-phone", "0612345678");
await page.type("#f-city", "سلا");
await page.type("#f-address", "حي السلام، زنقة 12، رقم 4");
await page.type("#f-note", "بغيت التوصيل بعد العصر");
await sleep(200);
await shoot(page, "m390-sheet", false);

const wa = await page.evaluate(() => {
  const href = document.getElementById("send-wa").href;
  const u = new URL(href);
  return { host: u.host, path: u.pathname, text: u.searchParams.get("text") };
});
console.log("WA_HOST:", wa.host, wa.path);
console.log("WA_TEXT_START");
console.log(wa.text);
console.log("WA_TEXT_END");

// decrease qty in sheet to 0.5 then remove a line
await page.evaluate(() => {
  const line = document.querySelectorAll(".line")[1];
  line.querySelector('.qty__btn[data-step="-1"]').click();
});
await sleep(150);
const afterDec = await page.evaluate(() => ({
  total: document.getElementById("sheet-total").textContent,
  secondQty: document.querySelectorAll(".line")[1].querySelector(".qty__input").value,
}));
console.log("AFTER_DEC:", JSON.stringify(afterDec));

await page.evaluate(() => document.querySelectorAll(".line__del")[0].click());
await sleep(150);
const afterDel = await page.evaluate(() => ({
  lines: document.querySelectorAll(".line").length,
  total: document.getElementById("sheet-total").textContent,
  count: document.getElementById("cart-count").textContent,
}));
console.log("AFTER_DEL:", JSON.stringify(afterDel));
await shoot(page, "m390-sheet-after", false);

await page.evaluate(() => document.querySelector("[data-close-sheet]").click());
await sleep(200);

// delivery section
await page.evaluate(() => { const el=document.getElementById("delivery"); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70); });
await sleep(200);
await shoot(page, "m390-delivery", false);

// contact + footer
await page.evaluate(() => { const el=document.getElementById("contact"); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70); });
await sleep(200);
await shoot(page, "m390-contact", false);

// phone links
const links = await page.evaluate(() => ({
  wa: [...document.querySelectorAll("[data-wa-phone]")].map((a) => a.href),
  tel: [...document.querySelectorAll("[data-tel]")].map((a) => a.href),
  headerText: document.querySelector(".phone-link").innerText.trim(),
}));
console.log("LINKS:", JSON.stringify(links, null, 1));

// 360 width
await page.setViewport({ width: 360, height: 780, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.reload({ waitUntil: "networkidle0" });
await page.evaluate(() => document.fonts.ready);
await shoot(page, "m360-full");

// overflow check at 360
const overflow = await page.evaluate(() => {
  const bad = [];
  const w = document.documentElement.clientWidth;
  document.querySelectorAll("body *").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && (r.right > w + 1.5 || r.left < -1.5)) {
      bad.push(el.tagName + "." + el.className + " " + Math.round(r.left) + ".." + Math.round(r.right));
    }
  });
  return { viewport: w, scrollW: document.documentElement.scrollWidth, bad: bad.slice(0, 12) };
});
console.log("OVERFLOW360:", JSON.stringify(overflow, null, 1));

// desktop
await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1 });
await page.reload({ waitUntil: "networkidle0" });
await page.evaluate(() => document.fonts.ready);
await shoot(page, "d1280-full");
await shoot(page, "d1280-hero", false);
await page.evaluate(() => { const el=document.getElementById("products"); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70); });
await sleep(200);
await shoot(page, "d1280-products", false);

await browser.close();
console.log("DONE");
