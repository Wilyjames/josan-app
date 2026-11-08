const { chromium } = require('playwright');
const LONG='Baustellenkoordinationsverantwortlicher-Sicherungsposten-Rangierbegleiter_ABCDEFGHIJKLMNOP';
(async()=>{const b=await chromium.launch();
for(const port of [5197,5196]){for(const w of [320,375]){for(const sz of ['haken','liste','gruppe','status']){const p=await b.newPage({viewport:{width:w,height:740}});
 await p.goto(`http://localhost:${port}/src/modules/dispoteam/__tests__/browser/bank.html?szene=${sz}`,{waitUntil:'networkidle'}).catch(()=>{});await p.waitForTimeout(1500);
 const r=await p.evaluate((L)=>{const panel=document.querySelector('.dt-panel')||document.body;
  // inject long word into every leaf text inside .dt-* elements
  let n=0;for(const e of panel.querySelectorAll('[class^="dt-"] , [class*=" dt-"]')){if(e.children.length===0&&e.textContent.trim()&&!e.closest('button')){e.textContent=e.textContent+' '+L;n++;}}
  const vw=innerWidth;const pr=panel.getBoundingClientRect();
  const hors=[...panel.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>Math.min(vw,pr.right)+1)}).map(e=>String(e.className).slice(0,25));
  return {inj:n,ov:document.documentElement.scrollWidth-vw,panelOv:panel.scrollWidth-panel.clientWidth,hors:[...new Set(hors)].slice(0,5),nh:hors.length};},LONG);
 console.log(port===5197?'prod':'tête',w,sz,JSON.stringify(r));await p.close();}}}
await b.close();})();
