import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--font-render-hinting=none']});
const p = await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto('http://127.0.0.1:8099/index.html',{waitUntil:'networkidle0'});
await p.evaluate(()=>{document.querySelectorAll('img[loading="lazy"]').forEach(i=>i.loading='eager');});
await new Promise(r=>setTimeout(r,1200));
// 1. chips (wrapped now) + top of grid
await p.evaluate(()=>document.querySelector('#products').scrollIntoView({block:'start'}));
await new Promise(r=>setTimeout(r,400));
await p.screenshot({path:'/tmp/shots/v3-chips.png'});
// 2. the two re-shot cards
for (const id of ['bastilla-hout','bastilla-louz','fekkas','briouat-kefta','gift-box']) {
  const el = await p.$('[data-product="'+id+'"]');
  await p.evaluate(s=>document.querySelector(s).scrollIntoView({block:'center'}), '[data-product="'+id+'"]');
  await new Promise(r=>setTimeout(r,350));
  await el.screenshot({path:'/tmp/shots/v3-card-'+id+'.png'});
}
// 3. cart sheet with the city select
await p.evaluate(()=>{ document.querySelector('[data-add]').click(); });
await new Promise(r=>setTimeout(r,300));
await p.evaluate(()=>{ document.getElementById('cartbar').click(); });
await new Promise(r=>setTimeout(r,700));
await p.evaluate(()=>document.getElementById('f-city').scrollIntoView({block:'center'}));
await new Promise(r=>setTimeout(r,400));
await p.screenshot({path:'/tmp/shots/v3-city.png'});
// 4. steps
await p.evaluate(()=>{ document.querySelector('.sheet__close')?.click(); });
await new Promise(r=>setTimeout(r,400));
const st = await p.$('#howto');
await p.evaluate(()=>document.querySelector('#howto').scrollIntoView({block:'center'}));
await new Promise(r=>setTimeout(r,400));
await st.screenshot({path:'/tmp/shots/v3-steps.png'});
// 5. sanity
const chk = await p.evaluate(()=>({
  chips:[...document.querySelectorAll('.chip')].map(c=>c.textContent),
  cards:document.querySelectorAll('[data-product]').length,
  chipsWrapped: (()=>{const b=document.getElementById('chips').getBoundingClientRect();const r=[...document.querySelectorAll('.chip')].map(c=>c.getBoundingClientRect().top);return new Set(r).size;})(),
  phoneInHtml: document.documentElement.outerHTML.includes('0676047175'),
}));
console.log(JSON.stringify(chk));
await b.close();
