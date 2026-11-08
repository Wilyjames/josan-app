const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [w,h] of [[1440,900],[1280,800],[1024,768],[1920,1080]]){const ctx=await b.newContext({viewport:{width:w,height:h},locale:'de-DE'});const p=await ctx.newPage();
 await p.goto('http://localhost:5223/?dev=dispo&welt=komm',{waitUntil:'domcontentloaded'});await p.waitForSelector('.pw-tile, .side-grp-items',{timeout:120000});
 if(await p.$('.pw-tile'))await p.$eval('.pw-tile',e=>e.click());await p.waitForSelector('[data-view="showroom"]',{state:'attached'});await p.$eval('[data-view="showroom"]',e=>e.click());await p.waitForTimeout(600);
 for(const a of ['zentrale.kommunikation.showroom','zentrale.kommunikation.team.showroom']){const x=await p.$(`[data-anker="${a}"]`);if(x){await x.evaluate(e=>e.click());await p.waitForTimeout(500)}}
 await p.waitForSelector('#komm-maquette.teamapp');await p.waitForTimeout(1000);
 await p.locator('[data-anker="team.zeile.team"]').first().click();await p.waitForTimeout(700);
 const out=[];
 for(const [nom,ouvre] of [['suche',async()=>{await p.locator('#komm-maquette .chat [aria-label*="Such"]').first().click()}],['umfrage',async()=>{await p.locator('#komm-maquette [aria-label="Menü"], #komm-maquette [aria-label*="Mehr"], #komm-maquette [data-anker*="menue"]').last().click();await p.waitForTimeout(300);await p.locator('#komm-maquette :is(button,[role=menuitem]):has-text("Umfrage erstellen")').first().click()}]]){
  try{await ouvre();await p.waitForTimeout(600);out.push(nom+' '+await p.evaluate(()=>{const r=document.querySelector('#komm-maquette .right');if(!r)return 'pas de .right';const q=r.getBoundingClientRect();const a=r.parentElement.getBoundingClientRect();return Math.round(q.left)+'-'+Math.round(q.right)+' parent '+Math.round(a.left)+'-'+Math.round(a.right)+' déborde '+Math.round(q.right-a.right)}));await p.keyboard.press('Escape');const x=p.locator('#komm-maquette .right [aria-label*="chlie"]').first();if(await x.count())await x.click();await p.waitForTimeout(300)}catch(e){out.push(nom+' ERR '+e.message.slice(0,60))}}
 console.log(w,out.join(' · '));await ctx.close()}
await b.close()})();
