import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--font-render-hinting=none']});
const p = await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto('http://127.0.0.1:8099/index.html',{waitUntil:'networkidle0'});
await new Promise(r=>setTimeout(r,900));
await p.evaluate(()=>{const h=document.querySelector('.site-header'); if(h) h.style.display='none';});
for (const [name,sel] of [['claims-about','#about'],['claims-delivery','#delivery']]) {
  const el = await p.$(sel);
  await p.evaluate(s=>document.querySelector(s).scrollIntoView({block:'center'}), sel);
  await new Promise(r=>setTimeout(r,400));
  await el.screenshot({path:'/tmp/shots/'+name+'.png'});
}
await b.close();
