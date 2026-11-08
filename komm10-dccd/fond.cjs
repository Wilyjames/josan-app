const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
// MA (arbre 5245), méthode de mes sondes MA
{const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await ctx.addInitScript(()=>{const f=()=>{if(document.documentElement.getAttribute('data-theme')!=='dark')document.documentElement.setAttribute('data-theme','dark')};const go=()=>{f();new MutationObserver(f).observe(document.documentElement,{attributes:true})};document.documentElement?go():document.addEventListener('readystatechange',go,{once:true})});
 const p=await ctx.newPage();await p.goto('http://localhost:5245/ma/heute?dev=ma&welt=palette&mid=ma-13');await p.waitForSelector('.maapp');await p.waitForTimeout(3000);
 console.log('MA sombre :',await p.evaluate(()=>document.documentElement.getAttribute('data-theme')+' fond .maapp '+getComputedStyle(document.querySelector('.maapp')).backgroundColor+' body '+getComputedStyle(document.body).backgroundColor));await ctx.close()}
// KOMM (5247), méthode de mes sondes KOMM : setAttribute après montage
{const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const p=await ctx.newPage();
 await p.goto('http://localhost:5247/?dev=dispo&welt=komm',{waitUntil:'domcontentloaded'});await p.waitForSelector('.pw-tile, .side-grp-items',{timeout:120000});if(await p.$('.pw-tile'))await p.$eval('.pw-tile',e=>e.click());await p.waitForSelector('[data-view="showroom"]',{state:'attached'});await p.$eval('[data-view="showroom"]',e=>e.click());await p.waitForTimeout(600);
 for(const a of ['zentrale.kommunikation.showroom','zentrale.kommunikation.team.showroom']){const x=await p.$(`[data-anker="${a}"]`);if(x){await x.evaluate(e=>e.click());await p.waitForTimeout(500)}}
 await p.waitForSelector('#komm-maquette.teamapp');await p.waitForTimeout(1200);await p.evaluate(()=>document.documentElement.setAttribute('data-theme','dark'));await p.waitForTimeout(4000);
 console.log('KOMM sombre (après 4 s) :',await p.evaluate(()=>{const k=document.querySelector('#komm-maquette');const m=k.querySelector('.msgs,#msgs,.list')||k;return document.documentElement.getAttribute('data-theme')+' fond #komm-maquette '+getComputedStyle(k).backgroundColor+' liste '+getComputedStyle(m).backgroundColor}));await ctx.close()}
await b.close()})();
