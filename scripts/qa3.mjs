import puppeteer from 'puppeteer-core';
const BASE='http://127.0.0.1:8099/';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--font-render-hinting=none']});
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto(BASE,{waitUntil:'networkidle2',timeout:60000});
await p.evaluate(()=>{document.querySelectorAll('img[loading="lazy"]').forEach(i=>i.loading='eager');});
await new Promise(r=>setTimeout(r,1500));
await p.evaluate(()=>{const c=[...document.querySelectorAll('[data-product]')];c[0].querySelector('[data-add]').click();c[1].querySelector('[data-add]').click();});
await new Promise(r=>setTimeout(r,300));
await p.evaluate(()=>document.getElementById('cartbar').click());
await new Promise(r=>setTimeout(r,600));
const before=await p.evaluate(()=>({count:document.getElementById('cart-count').textContent,total:document.getElementById('sheet-total').textContent}));
await p.evaluate(()=>{const l=[...document.querySelectorAll('#cart-lines li')][0];[...l.querySelectorAll('button')].find(b=>b.textContent.trim()==='حيد').click();});
await new Promise(r=>setTimeout(r,400));
const after=await p.evaluate(()=>({count:document.getElementById('cart-count').textContent,total:document.getElementById('sheet-total').textContent,lines:document.querySelectorAll('#cart-lines li').length}));
await p.evaluate(()=>{const l=[...document.querySelectorAll('#cart-lines li')][0];[...l.querySelectorAll('button')].find(b=>b.textContent.trim()==='حيد').click();});
await new Promise(r=>setTimeout(r,400));
const empty=await p.evaluate(()=>({lines:document.querySelectorAll('#cart-lines li').length,emptyMsg:document.getElementById('cart-empty').textContent.trim(),cartbarHidden:document.getElementById('cartbar').hidden}));
await p.evaluate(()=>{document.querySelector('.sheet__close')?.click();});
await new Promise(r=>setTimeout(r,400));
for (const id of ['mhancha-louz','ghriouch','mqroute','sellou','briouat-kefta','fekkas']) {
  const el=await p.$('[data-product="'+id+'"]');
  await p.evaluate(s=>document.querySelector(s).scrollIntoView({block:'center'}),'[data-product="'+id+'"]');
  await new Promise(r=>setTimeout(r,300));
  await el.screenshot({path:'/tmp/shots/final-'+id+'.png'});
}
console.log(JSON.stringify({before,after,empty}));
await b.close();
