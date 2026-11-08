const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [w,h] of JSON.parse(process.env.SZ)){const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,locale:'de-DE'});const p=await ctx.newPage();
 await p.goto('http://localhost:'+(process.env.PORT||5242)+'/?dev=dispo&welt=komm',{waitUntil:'domcontentloaded'});await p.waitForSelector('.pw-tile, .side-grp-items',{timeout:120000});
 if(await p.$('.pw-tile'))await p.$eval('.pw-tile',e=>e.click());await p.waitForSelector('[data-view="showroom"]',{state:'attached'});await p.$eval('[data-view="showroom"]',e=>e.click());await p.waitForTimeout(600);
 for(const a of ['zentrale.kommunikation.showroom','zentrale.kommunikation.team.showroom']){const x=await p.$(`[data-anker="${a}"]`);if(x){await x.evaluate(e=>e.click());await p.waitForTimeout(500)}}
 await p.waitForSelector('#komm-maquette.teamapp');await p.waitForTimeout(1200);for(const x of await p.locator('.nbell-ruf-x').all())await x.click().catch(()=>0);
 const views=[...await p.evaluate(()=>[...document.querySelectorAll('[data-anker^="team.rail."]')].map(e=>e.getAttribute('data-anker'))),'FIL'];
 for(const r of views){if(r==='FIL'){await p.locator('[data-anker="team.rail.chats"]').first().evaluate(e=>e.click()).catch(()=>0);await p.waitForTimeout(500);const z=p.locator('[data-anker="team.zeile.team"]').first();await z.evaluate(e=>e.scrollIntoView({block:'center'}));const zb=await z.boundingBox();await p.touchscreen.tap(zb.x+zb.width/2,zb.y+zb.height/2);await p.waitForTimeout(900)}else{await p.locator(`[data-anker="${r}"]`).first().evaluate(e=>e.click()).catch(()=>0);await p.waitForTimeout(700)}
  const res=await p.evaluate(async()=>{const out=[];const els=[...document.querySelectorAll('#komm-maquette :is(button,a[href],[role=button],input,select,textarea)')].filter(e=>e.getClientRects().length&&!e.disabled&&getComputedStyle(e).visibility!=='hidden');
   for(const e of els){e.scrollIntoView({block:'center',inline:'nearest'});await new Promise(r=>setTimeout(r,5));const q=e.getBoundingClientRect();if(!q.width)continue;const cx=q.left+q.width/2,cy=q.top+q.height/2;const c0=document.elementFromPoint(cx,cy);if(!(c0&&(e===c0||e.contains(c0))))continue;let ok=0;for(const dx of [-21,0,21])for(const dy of [-21,0,21]){const hh=document.elementFromPoint(cx+dx,cy+dy);if(hh&&(e===hh||e.contains(hh)))ok++}
    if(ok<7)out.push((e.getAttribute('data-anker')||e.getAttribute('aria-label')||e.textContent.trim()||e.className).toString().slice(0,26)+' '+Math.round(q.width)+'x'+Math.round(q.height)+' '+ok+'/9')}return [...new Set(out)]});
  console.log(w+'x'+h,r.replace('team.rail.',''),res.length,res.slice(0,14).join(' | '))}
 // texte d'aide de la saisie
 
 
 await ctx.close()}
await b.close()})();
