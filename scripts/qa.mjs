import puppeteer from 'puppeteer-core';
const BASE = process.argv[2] || 'http://127.0.0.1:8099/';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--font-render-hinting=none']});
const p = await b.newPage();
const errors = [];
p.on('pageerror', e => errors.push('pageerror: '+e.message));
p.on('requestfailed', r => errors.push('failed: '+r.url()));
await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto(BASE, {waitUntil:'networkidle2', timeout:60000});
await p.evaluate(()=>{document.querySelectorAll('img[loading="lazy"]').forEach(i=>i.loading='eager');});
await new Promise(r=>setTimeout(r,1500));
const R = {};
R.cards = await p.evaluate(()=>{
  const cards=[...document.querySelectorAll('[data-product]')];
  return {count:cards.length, empty:cards.filter(c=>!c.querySelector('.card__name').textContent.trim()||!c.querySelector('.price__num').textContent.trim()).map(c=>c.getAttribute('data-product')),
          names:cards.map(c=>c.querySelector('.card__name').textContent.trim()+' '+c.querySelector('.price__num').textContent.trim()+'/'+c.querySelector('.price__unit').textContent.trim())};
});
R.images = await p.evaluate(()=>{
  const imgs=[...document.querySelectorAll('.card__media img')];
  return {total:imgs.length, broken:imgs.filter(i=>i.naturalWidth===0).map(i=>i.getAttribute('src')),
          webp: imgs.filter(i=>i.currentSrc&&i.currentSrc.endsWith('.webp')).length};
});
R.leakBefore = await p.evaluate(()=>{
  const h=document.documentElement.outerHTML;
  return {phone:h.includes('0676047175'), wa:h.includes('212676047175'), deadDomain:h.includes('dar-alhalwa.on.ma'),
          internalNote:h.includes('خاصك تكتبه')||h.includes('⚠️')};
});
await p.evaluate(()=>{ [...document.querySelectorAll('[data-product]')][0].querySelector('[data-add]').click(); });
await new Promise(r=>setTimeout(r,300));
await p.evaluate(()=>{
  const c=[...document.querySelectorAll('[data-product]')][4];
  c.querySelector('[data-add]').click();
  const q=c.querySelector('.qty__input'); q.value='2'; q.dispatchEvent(new Event('blur'));
});
await new Promise(r=>setTimeout(r,300));
R.cart = await p.evaluate(()=>({count:document.getElementById('cart-count').textContent,
  total:document.getElementById('cart-total').textContent,
  rows:window.__shop.cart().map(r=>r.id+' x'+r.qty)}));
await p.evaluate(()=>document.getElementById('cartbar').click());
await new Promise(r=>setTimeout(r,700));
R.sheet = await p.evaluate(()=>({open:!document.getElementById('sheet').hidden,
  lines:document.querySelectorAll('#cart-lines li').length,
  sheetTotal:document.getElementById('sheet-total').textContent}));
await p.type('#f-name','عبدو العلمي');
await p.type('#f-phone','0612345678');
await p.select('#f-city','سلا');
await p.type('#f-address','حي السلام، زنقة 12، رقم 5');
R.cityOptions = await p.evaluate(()=>[...document.querySelectorAll('#f-city option')].map(o=>o.textContent));
await p.select('#f-city','__other');
await new Promise(r=>setTimeout(r,250));
R.otherVisible = await p.evaluate(()=>!document.getElementById('f-city-other').hidden);
await p.type('#f-city-other','القنيطرة');
R.orderText = await p.evaluate(()=>{
  const sel=document.getElementById('f-city'), other=document.getElementById('f-city-other');
  const city = sel.value==='__other'? other.value : sel.value;
  return window.__shop.buildOrderText(window.__shop.cart().map(r=>({name:r.name,price:r.price,qty:r.qty,unit:r.unit})),
    {name:'عبدو العلمي',phone:'0612345678',city:city,address:'حي السلام، زنقة 12، رقم 5',note:''});
});
await p.evaluate(()=>document.querySelector('[data-contact-open]').click());
await new Promise(r=>setTimeout(r,300));
R.leakAfter = await p.evaluate(()=>{const h=document.documentElement.outerHTML;return {phone:h.includes('0676047175'), wa:h.includes('212676047175')};});
R.errors = errors;
console.log(JSON.stringify(R,null,1));
await b.close();
