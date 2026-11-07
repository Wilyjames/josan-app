const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const out=process.argv[2];
for(const w of [320,375,414,768,1024,1440]){const p=await b.newPage({viewport:{width:w,height:900}});
 await p.goto('http://localhost:5191/?dev=ma&mid=dorian-hellmann',{waitUntil:'networkidle'}).catch(()=>{});await p.waitForTimeout(2500);
 const txt=await p.evaluate(()=>document.body.innerText);const ov=await p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
 const demo=(txt.match(/Demo · [^\n]*/g)||[]);
 console.log(w,'heute-ov',ov,'demo',JSON.stringify(demo.slice(0,4)));
 await p.screenshot({path:`${out}/heute-${w}.png`});
 // Schichten tab
 const t=p.getByText(/^Schichten$|Meine Schichten/).first(); if(await t.count()){await t.click().catch(()=>{});await p.waitForTimeout(1200);
  const ov2=await p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);const t2=await p.evaluate(()=>document.body.innerText);
  console.log(w,'schichten-ov',ov2,'demo',(t2.match(/Demo · [^\n]*/g)||[]).length);await p.screenshot({path:`${out}/schichten-${w}.png`,fullPage:true});} else console.log(w,'pas d onglet Schichten trouvé');
 await p.close();}
await b.close();})();
