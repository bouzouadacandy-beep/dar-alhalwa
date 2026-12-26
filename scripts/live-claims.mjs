import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--font-render-hinting=none']});
const p = await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.goto('https://bouzouadacandy-beep.github.io/dar-alhalwa/',{waitUntil:'networkidle2', timeout:60000});
await new Promise(r=>setTimeout(r,1500));
await p.evaluate(()=>{const h=document.querySelector('.site-header'); if(h) h.style.display='none';});
for (const [name,sel] of [['final-about','#about'],['final-delivery','#delivery']]) {
  const el = await p.$(sel);
  await p.evaluate(s=>document.querySelector(s).scrollIntoView({block:'center'}), sel);
  await new Promise(r=>setTimeout(r,500));
  await el.screenshot({path:'/tmp/shots/'+name+'.png'});
}
const msg = await p.evaluate(()=>window.__shop.buildOrderText([{name:'بسطيلة بالحوت',price:1200,qty:1,unit:'الصينية'}],{name:'عبدو',phone:'0600000000',city:'سلا',address:'حي السلام',note:''}));
console.log(msg);
await b.close();
