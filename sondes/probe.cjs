const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:414,height:900}});
const logs=[];p.on('console',m=>{if(m.type()==='error')logs.push(m.text().slice(0,160))});
await p.goto('http://localhost:5191/?dev=ma&mid=dorian-hellmann',{waitUntil:'networkidle'});await p.waitForTimeout(3000);
const r=await p.evaluate(()=>{const ks=Object.keys(localStorage);return {n:ks.length,ks:ks.slice(0,30)}});console.log(JSON.stringify(r));
for(const sel of ['Plan','Heute']){await p.getByText(sel,{exact:true}).last().click().catch(e=>console.log('noclick',sel));await p.waitForTimeout(1500);
 const t=await p.evaluate(()=>document.body.innerText);console.log(sel,'::',t.replace(/\n+/g,' | ').slice(0,700));
 await p.screenshot({path:`${process.argv[2]}/tab-${sel}.png`,fullPage:true});}
console.log('errs',logs.slice(0,5));await b.close();})();
