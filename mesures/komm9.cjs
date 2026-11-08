const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:390,height:844},hasTouch:true})).newPage();
 await p.goto('http://localhost:5321/?dev=dispo',{waitUntil:'domcontentloaded',timeout:120000}); await p.waitForSelector('.pw-tile, .side-grp-items',{timeout:120000}); if(await p.$('.pw-tile')) await p.$eval('.pw-tile',e=>e.click());
 await p.waitForSelector('[data-view="showroom"]',{state:'attached',timeout:60000}); await p.$eval('[data-view="showroom"]',e=>e.click()); await p.waitForTimeout(1500);
 for (const c of ['durchfuehrung','antr']) { const l=p.locator(`[data-anker="zentrale.kommunikation.${c}"]`); await l.scrollIntoViewIfNeeded(); await p.waitForTimeout(700); const bb=await l.boundingBox();
  const info=await p.evaluate(([c,x,y])=>{ const e=document.querySelector(`[data-anker="zentrale.kommunikation.${c}"]`); const r=e.getBoundingClientRect(); const sc=e.closest('.zentrale-glieder'); const cs=getComputedStyle(sc); return {rect:[r.left,r.top,r.right,r.bottom].map(Math.round), vw:innerWidth, vh:innerHeight, scroller:cs.overflowX+' sw='+sc.scrollWidth+' cw='+sc.clientWidth+' sl='+sc.scrollLeft, hit:!!document.elementFromPoint(x,y)}; },[c,bb.x+bb.width/2,bb.y+bb.height/2]);
  console.log(c, JSON.stringify(bb), JSON.stringify(info));
  if (c==='antr') { await p.touchscreen.tap(bb.x+bb.width/2, bb.y+bb.height/2); await p.waitForTimeout(1200); console.log('après tap, vue antr active ?', await p.evaluate(()=>!!document.querySelector('[data-anker="zentrale.kommunikation.antr"][aria-current="page"], [data-anker="zentrale.kommunikation.antr"].an'))); await p.screenshot({path:process.argv[2]+'/komm-390-antr.png'}); }
 }
 await b.close(); })();
