const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const th of ['light','dark'])for(const [w,h] of [[320,568],[390,844],[768,1024],[1440,900]]){const t=w<1024;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE'});const p=await ctx.newPage();
 await p.goto('http://localhost:5223/?dev=dispo&welt=komm',{waitUntil:'domcontentloaded'});await p.waitForSelector('.pw-tile, .side-grp-items',{timeout:120000});
 if(await p.$('.pw-tile'))await p.$eval('.pw-tile',e=>e.click());await p.waitForSelector('[data-view="showroom"]',{state:'attached'});await p.$eval('[data-view="showroom"]',e=>e.click());await p.waitForTimeout(600);
 for(const a of ['zentrale.kommunikation.showroom','zentrale.kommunikation.team.showroom']){const x=await p.$(`[data-anker="${a}"]`);if(x){await x.evaluate(e=>e.click());await p.waitForTimeout(500)}}
 await p.waitForSelector('#komm-maquette.teamapp');await p.waitForTimeout(1000);await p.evaluate(t=>{document.documentElement.setAttribute('data-theme',t);document.documentElement.style.scrollBehavior='auto'},th);
 const rails=await p.evaluate(()=>[...document.querySelectorAll('[data-anker^="team.rail."]')].map(e=>e.getAttribute('data-anker')));
 const out=[];
 for(const r of rails.filter(a=>/einst|set|mitt|glocke|bell/.test(a))){
  await p.locator(`[data-anker="${r}"]`).first().evaluate(e=>e.click());await p.waitForTimeout(700);
  const m=await p.evaluate(()=>[...document.querySelectorAll('#komm-maquette .tgl')].filter(e=>e.offsetParent).map(e=>{e.scrollIntoView({block:'center'});const q=e.getBoundingClientRect();const hh=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);const cs=getComputedStyle(e);return (e.dataset.anker||e.textContent.trim().slice(0,14))+':'+Math.round(q.width)+'x'+Math.round(q.height)+(e.disabled?' dis op'+cs.opacity+' cur:'+cs.cursor:'')+(e.contains(hh)?'':' COUVERT')+(q.right>innerWidth+1?' HORS':'')}).join(', '));
  out.push(r+' → '+m);
  if(w===390)await p.screenshot({path:`${process.env.S}/t6-${r.split('.').pop()}-${th}.png`});
 }
 console.log(th,w,rails.length,out.join(' ‖ '));await ctx.close()}
await b.close()})();
