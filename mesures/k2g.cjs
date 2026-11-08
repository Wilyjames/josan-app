const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:320,height:568}})).newPage();
 await p.goto('http://localhost:5331/?dev=dispo',{waitUntil:'domcontentloaded',timeout:120000}); await p.waitForSelector('.pw-tile, .side-grp-items',{timeout:120000}); if(await p.$('.pw-tile')) await p.$eval('.pw-tile',e=>e.click());
 await p.waitForSelector('[data-view="showroom"]',{state:'attached',timeout:60000}); await p.$eval('[data-view="showroom"]',e=>e.click()); await p.waitForSelector('[data-anker="zentrale.kommunikation.team.showroom"]'); await p.$eval('[data-anker="zentrale.kommunikation.team.showroom"]',e=>e.click()); await p.waitForSelector('[data-anker="team.rail"]');
 await p.click('[data-anker="team.rail.anforderungen"]'); await p.waitForTimeout(2500);
 const y=async()=>Math.round((await p.locator('[data-anker="team.anforderung.neu.auf"]').boundingBox()).y);
 console.log('avant', await y()); await p.mouse.move(160,400); for(let i=0;i<6;i++){ await p.mouse.wheel(0,300); await p.waitForTimeout(250);} console.log('après molette', await y());
 const info=await p.evaluate(()=>{ const de=document.documentElement, bo=document.body; return {html:getComputedStyle(de).overflowY, body:getComputedStyle(bo).overflowY, bodyH:bo.scrollHeight, se:document.scrollingElement.tagName, st:document.scrollingElement.scrollTop}; }); console.log(JSON.stringify(info));
 await p.screenshot({path:process.argv[2]+'/k2-320-apres-molette.png'});
 // même geste sur fdec110807 n'existe pas (pas de panneau) ; comparer avec la liste Chats
 await b.close(); })();
