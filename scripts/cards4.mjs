import puppeteer from 'puppeteer-core';
const BASE=process.argv[2]||'http://127.0.0.1:8099/';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--font-render-hinting=none']});
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto(BASE,{waitUntil:'networkidle0'});
await p.evaluate(()=>document.fonts.ready);
await p.addStyleTag({content:'.site-header{position:static !important}'});
await p.evaluate(()=>{document.querySelectorAll('img').forEach(i=>{i.loading='eager';i.decoding='sync';});});
await new Promise(r=>setTimeout(r,1200));
const ids=['briouat-louz','sfiha-louz','warqa','gift-box'];
for(const id of ids){
  const info=await p.evaluate(i=>{
    const e=document.querySelector(`[data-product="${i}"]`); if(!e) return null;
    const img=e.querySelector('img'); const r=e.getBoundingClientRect();
    return {alt:img.alt,nat:img.naturalWidth,src:img.currentSrc.split('/').pop(),top:r.top+window.scrollY,height:r.height};
  },id);
  if(!info){console.log('MISSING '+id);continue;}
  await p.screenshot({path:`/tmp/card-${id}.png`,clip:{x:0,y:Math.max(0,info.top-6),width:390,height:info.height+12},captureBeyondViewport:true});
  console.log(id,JSON.stringify(info));
}
await p.goto(BASE+'credits.html',{waitUntil:'networkidle0'});
await p.addStyleTag({content:'.site-header{position:static !important}'});
await new Promise(r=>setTimeout(r,500));
await p.screenshot({path:'/tmp/credits.png'});
await b.close();
