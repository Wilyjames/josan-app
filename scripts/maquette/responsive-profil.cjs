require("../sondes-garde/nur-vitest.cjs");   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
const { chromium } = require("../lib/playwright-garde.mjs");
const tailles = [[320,568],[360,740],[375,667],[390,844],[412,915],[414,896],[428,926],[600,960],[768,1024],[820,1180],[1024,768],[1280,800],[1440,900],[1920,1080],[1050,800],[1100,800],[1150,800],[1200,800]];
(async()=>{const b=await chromium.launch();
for (const [w,h] of tailles) {
const p=await b.newPage({viewport:{width:w,height:h},timezoneId:'Europe/Berlin'}); await p.clock.setFixedTime(new Date('2026-11-09T07:30:00+01:00'));
await p.goto('http://localhost:5179/ma/heute?dev=ma&welt=palette&mid=ma-13',{waitUntil:'domcontentloaded'});await p.waitForSelector('.maapp',{timeout:60000});await p.waitForTimeout(2000);
await p.locator('[data-anker="ma-avatar"], .mx-avb').first().click();await p.waitForTimeout(500);
const m=p.locator('.mx-sheet.on button').filter({hasText:/Profil/}).first(); if(await m.count()) await m.click();
await p.waitForSelector('.mx-prof-page');await p.waitForTimeout(800);
const r=await p.evaluate(()=>{const d=document.documentElement,root=document.querySelector('.mx-prof-page');const bad=[];
for(const sec of root.querySelectorAll('section')){const R=sec.getBoundingClientRect();
 for(const e of sec.querySelectorAll('*')){const q=e.getBoundingClientRect();if(!q.width)continue;if(q.right>R.right+0.5||q.left<R.left-0.5)bad.push('hors '+sec.id+' '+e.tagName+'.'+e.className);
  if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflowX!=='visible'&&!['INPUT','TEXTAREA','SELECT'].includes(e.tagName))bad.push('coupé '+sec.id+' '+e.tagName+'.'+e.className+' '+(e.textContent||'').trim().slice(0,20));
  if(e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+1)bad.push('déborde '+sec.id+' '+(e.textContent||'').trim().slice(0,20));}}
const g=root.querySelector('.mx-vgrid').getBoundingClientRect(); const vd=[...root.querySelectorAll('.mx-vd')]; const last=vd[6].getBoundingClientRect();
for(const v of vd){const b=v.querySelector('b'); if(b&&b.scrollWidth>v.clientWidth+1)bad.push('date coupée '+b.textContent);}
return {sw:d.scrollWidth,cw:d.clientWidth,so:Math.round(last.right)<=Math.round(g.right)+0.5,cell:Math.round(last.width),fs:getComputedStyle(vd[0].querySelector('b')).fontSize,bad:[...new Set(bad)].slice(0,4)};});
console.log(w+'x'+h,r.sw<=r.cw?'OK':'DEFILEMENT '+r.sw,'So-dans-grille:'+r.so,'case:'+r.cell+'px',r.fs,JSON.stringify(r.bad)); await p.close();}
await b.close();})();
