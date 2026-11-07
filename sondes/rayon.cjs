const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
for(const w of [1440,820,390]){const p=await b.newPage({viewport:{width:w,height:900}});
 await p.goto('http://localhost:5193/?dev=dispo',{waitUntil:'networkidle'}).catch(()=>{});await p.waitForTimeout(3000);
 const prof=p.getByText('Geschäftsführung',{exact:true}).first(); if(await prof.count()){await prof.click().catch(()=>{});await p.waitForTimeout(2000);}
 let r=await p.evaluate(()=>{const q=s=>{const e=document.querySelector(s);if(!e)return null;const c=getComputedStyle(e);return [c.borderTopLeftRadius,c.borderTopRightRadius,c.borderBottomLeftRadius,c.borderBottomRightRadius].join(" ")+(e.offsetParent||c.position==="fixed"?"":" (caché)")};return {side:q('.side.no-print'),brand:q('.side.no-print .side-brand')}});
 if(w<1000&&r.side&&r.side.includes('caché')){const t=await p.$('[aria-label*="enü"], [title*="enü"], .burger, .menu-btn, .hamb, button.mbt.menu');if(t){await t.click().catch(()=>{});await p.waitForTimeout(800);r=await p.evaluate(()=>{const q=s=>{const e=document.querySelector(s);if(!e)return null;const c=getComputedStyle(e);return [c.borderTopLeftRadius,c.borderTopRightRadius,c.borderBottomLeftRadius,c.borderBottomRightRadius].join(" ")};return {side:q('.side.no-print'),open:!!document.querySelector('.side.no-print.open'),brand:q('.side.no-print .side-brand')}});}}
 console.log(w,JSON.stringify(r));await p.screenshot({path:`${process.argv[2]}/rayon-${w}.png`});await p.close();}
await b.close();})();
