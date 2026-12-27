import puppeteer from 'puppeteer-core';
const BASE=process.argv[2]||'http://127.0.0.1:8099/';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const p=await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto(BASE,{waitUntil:'networkidle2'});
await p.addStyleTag({content:'.site-header{position:static !important}'});
await new Promise(r=>setTimeout(r,900));
// qty + twice on briouat card
await p.evaluate(()=>{
  const c=[...document.querySelectorAll('[data-product]')].find(x=>x.getAttribute('data-product')==='briouat-louz');
  const plus=[...c.querySelectorAll('button[data-step]')].find(b=>b.getAttribute('data-step')==='1');
  plus.click(); plus.click();
  c.querySelector('[data-add]').click();
});
await new Promise(r=>setTimeout(r,300));
const after=await p.evaluate(()=>{
  const c=[...document.querySelectorAll('[data-product]')].find(x=>x.getAttribute('data-product')==='briouat-louz');
  return {qty:c.querySelector('.qty__input').value, count:document.getElementById('cart-count').textContent, total:document.getElementById('cart-total').textContent};
});
// cart bar -> sheet, then remove
await p.evaluate(()=>document.getElementById('cartbar').click());
await new Promise(r=>setTimeout(r,500));
const sheet=await p.evaluate(()=>({lines:document.querySelectorAll('#cart-lines li').length, total:document.getElementById('sheet-total').textContent,
  line1:document.querySelector('#cart-lines li .line__sum')?.textContent}));
await p.evaluate(()=>document.querySelector('#cart-lines [data-del]').click());
await new Promise(r=>setTimeout(r,400));
const removed=await p.evaluate(()=>({lines:document.querySelectorAll('#cart-lines li').length, empty:!document.getElementById('cart-empty').hidden, count:document.getElementById('cart-count').textContent}));
// credits awaiting section shot
await p.goto(BASE+'credits.html',{waitUntil:'networkidle2'});
await p.addStyleTag({content:'.site-header{position:static !important}'});
await new Promise(r=>setTimeout(r,600));
const sec=await p.evaluate(()=>{
  const h=[...document.querySelectorAll('h2')].find(x=>x.textContent.includes('كنتسناو'));
  const r=h.getBoundingClientRect();
  return {top:r.top+window.scrollY};
});
await p.screenshot({path:'/tmp/credits-awaiting.png',clip:{x:0,y:Math.max(0,sec.top-24),width:390,height:420},captureBeyondViewport:true});
console.log(JSON.stringify({after,sheet,removed,errs},null,1));
await b.close();
