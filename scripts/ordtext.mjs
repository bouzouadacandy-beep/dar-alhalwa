import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({width:390,height:844});
await p.goto('http://127.0.0.1:8099/index.html',{waitUntil:'networkidle0'});
const msg = await p.evaluate(()=>window.__shop.buildOrderText([{name:'بسطيلة بالحوت',price:1200,qty:1,unit:'الصينية'}],{name:'عبدو',phone:'0600000000',city:'سلا',address:'حي السلام',note:''}));
console.log(msg);
await b.close();
