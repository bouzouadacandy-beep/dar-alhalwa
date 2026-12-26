import puppeteer from 'puppeteer-core';
const items=[['sfiha-louz','صفيحة باللوز'],['warqa','ورقة البسطيلة'],['gift-box','علبة الهدايا']];
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--font-render-hinting=none']});
const p=await b.newPage();
await p.setViewport({width:1200,height:900,deviceScaleFactor:1});
await p.goto('http://127.0.0.1:8099/ph-tmp.html',{waitUntil:'networkidle0'});
await p.evaluate(()=>document.fonts.ready);
for (const [id,name] of items){
  await p.evaluate(n=>{document.getElementById('name').textContent=n;}, name);
  await new Promise(r=>setTimeout(r,350));
  await p.screenshot({path:'/tmp/ph-'+id+'.png'});
}
console.log('done');
await b.close();
