import puppeteer from 'puppeteer-core';
const BASE = process.argv[2] || 'http://127.0.0.1:8099/';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--font-render-hinting=none']});
const p = await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ window.__opened=null; window.open=function(u){ window.__opened=u; return {focus(){},closed:false}; }; });
await p.goto(BASE,{waitUntil:'networkidle2',timeout:60000});
await new Promise(r=>setTimeout(r,1200));
const R={};
await p.evaluate(()=>{
  const cards=[...document.querySelectorAll('[data-product]')];
  cards.find(c=>c.dataset.product==='bastilla-hout').querySelector('[data-add]').click();
  cards.find(c=>c.dataset.product==='fekkas').querySelector('[data-add]').click();
});
await new Promise(r=>setTimeout(r,300));
R.afterAdd = await p.evaluate(()=>({count:document.getElementById('cart-count').textContent,total:document.getElementById('cart-total').textContent}));
await p.evaluate(()=>document.getElementById('cartbar').click());
await new Promise(r=>setTimeout(r,600));
await p.evaluate(()=>{
  const lines=[...document.querySelectorAll('#cart-lines li')];
  const l=lines.find(li=>li.textContent.includes('فقاص'));
  const plus=[...l.querySelectorAll('[data-step]')].find(b=>b.getAttribute('data-step')==='1');
  plus.click(); plus.click();
});
await new Promise(r=>setTimeout(r,300));
R.afterQty = await p.evaluate(()=>({total:document.getElementById('sheet-total').textContent,count:document.getElementById('cart-count').textContent}));
R.removeButtons = await p.evaluate(()=>{
  const lines=[...document.querySelectorAll('#cart-lines li')];
  const l=lines.find(li=>li.textContent.includes('بسطيلة بالحوت'));
  return [...l.querySelectorAll('button')].map(b=>(b.getAttribute('aria-label')||b.textContent.trim()||b.className));
});
await p.evaluate(()=>{
  const lines=[...document.querySelectorAll('#cart-lines li')];
  const l=lines.find(li=>li.textContent.includes('بسطيلة بالحوت'));
  const rm=[...l.querySelectorAll('button')].find(b=>/حيد|remove|مسح/i.test(b.getAttribute('aria-label')||''));
  if(rm) rm.click(); else window.__noRemove=true;
});
await new Promise(r=>setTimeout(r,300));
R.afterRemove = await p.evaluate(()=>({total:document.getElementById('sheet-total').textContent,count:document.getElementById('cart-count').textContent,noRemove:!!window.__noRemove}));
await p.type('#f-name','عبدو العلمي');
await p.type('#f-phone','0612345678');
await p.select('#f-city','تمارة');
await p.type('#f-address','حي السلام، زنقة 12، رقم 5');
await p.click('#send-wa');
await new Promise(r=>setTimeout(r,600));
const url = await p.evaluate(()=>window.__opened);
R.opened = url ? url.slice(0,52)+'...' : null;
if (url) {
  const q = decodeURIComponent(url.split('?text=')[1]||'');
  R.orderText = q;
  R.orderChecks = {hasName:q.includes('عبدو العلمي'),hasPhone:q.includes('0612345678'),hasCity:q.includes('تمارة'),
    hasAddress:q.includes('زنقة 12'),hasItem:q.includes('فقاص'),hasTotal:/المجموع: 360/.test(q),
    hasLink:q.includes('https://bouzouadacandy-beep.github.io/dar-alhalwa/'),
    hasPayment:q.includes('الدفع عند التسليم ولا عند الاستلام من المحل'),
    hasPreorder:q.includes('كلشي بالطلب المسبق'),waNumber:url.startsWith('https://wa.me/212676047175')};
}
R.errs=errs;
console.log(JSON.stringify(R,null,1));
await b.close();
