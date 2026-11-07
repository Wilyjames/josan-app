const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const out=process.argv[2];
for(const w of [320,375,414,768,1024,1440]){const p=await b.newPage({viewport:{width:w,height:900}});
 await p.goto('http://localhost:5191/?dev=ma&mid=dorian-hellmann&welt=ma',{waitUntil:'networkidle'}).catch(()=>{});await p.waitForTimeout(2500);
 for(const tab of ['Heute','Plan']){await p.getByText(tab,{exact:true}).last().click().catch(()=>{});await p.waitForTimeout(1200);
  const r=await p.evaluate(()=>{const t=document.body.innerText;const over=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>window.innerWidth+1}).length;
   return {ov:document.documentElement.scrollWidth-window.innerWidth,over,demo:(t.match(/Demo · [^\n]*/g)||[]).length,kw:(t.match(/KW \d+ · \d+ Schichten[^\n]*/)||[''])[0]}});
  console.log(w,tab,JSON.stringify(r));await p.screenshot({path:`${out}/v2-${tab}-${w}.png`,fullPage:true});}
 await p.close();}
await b.close();})();
