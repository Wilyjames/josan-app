const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const P=process.env.PORT||5242;
for(const [w,h] of [[390,844],[1440,900]]){const t=w<1024;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE'});const p=await ctx.newPage();
 await p.goto(`http://localhost:${P}/?dev=dispo&welt=komm`,{waitUntil:'domcontentloaded'});await p.waitForSelector('.pw-tile, .side-grp-items',{timeout:120000});
 if(await p.$('.pw-tile'))await p.$eval('.pw-tile',e=>e.click());await p.waitForSelector('[data-view="showroom"]',{state:'attached'});await p.$eval('[data-view="showroom"]',e=>e.click());await p.waitForTimeout(600);
 for(const a of ['zentrale.kommunikation.showroom','zentrale.kommunikation.team.showroom']){const x=await p.$(`[data-anker="${a}"]`);if(x){await x.evaluate(e=>e.click());await p.waitForTimeout(500)}}
 await p.waitForSelector('#komm-maquette.teamapp');await p.waitForTimeout(1200);
 const rails=await p.evaluate(()=>[...document.querySelectorAll('[data-anker^="team.rail."]')].map(e=>e.getAttribute('data-anker')));const res={};
 for(const r of rails){await p.locator(`[data-anker="${r}"]`).first().evaluate(e=>e.click()).catch(()=>0);await p.waitForTimeout(600);
  const g=await p.evaluate(()=>{const o=new Set();for(const e of document.querySelectorAll('#komm-maquette *')){if(!e.getClientRects().length)continue;for(const n of e.childNodes){if(n.nodeType!==3)continue;const m=n.textContent.match(/\p{Extended_Pictographic}️?/gu);if(!m)continue;const cs=getComputedStyle(e);const txt=n.textContent.trim();const glued=/\p{Extended_Pictographic}️?[A-Za-zÄÖÜäöü]/u.test(txt);o.add(m.join('')+'@'+cs.fontSize+(glued?' COLLÉ':'')+' «'+txt.slice(0,18)+'»')}}return [...o].slice(0,10).join(' | ')});if(g)res[r.replace('team.rail.','')]=g}
 console.log(w,JSON.stringify(res,null,0));await ctx.close()}await b.close()})();
