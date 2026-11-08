const {chromium}=require('playwright');
const SZ=process.env.SZ?JSON.parse(process.env.SZ):[[320,568],[390,844],[667,375],[768,1024],[1024,768],[1440,900]];
(async()=>{const b=await chromium.launch();
for(const th of ['light','dark'])for(const [w,h] of SZ){const t=w<1024||h<500;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE',timezoneId:'Europe/Berlin'});const p=await ctx.newPage();const fe=[];p.on('pageerror',e=>fe.push(e.message));
 await p.goto('http://localhost:5237/?dev=dispo&welt=komm',{waitUntil:'domcontentloaded'});await p.waitForSelector('.pw-tile, .side-grp-items',{timeout:120000});
 if(await p.$('.pw-tile'))await p.$eval('.pw-tile',e=>e.click());await p.waitForSelector('[data-view="showroom"]',{state:'attached'});await p.$eval('[data-view="showroom"]',e=>e.click());await p.waitForTimeout(600);
 for(const a of ['zentrale.kommunikation.showroom','zentrale.kommunikation.team.showroom']){const x=await p.$(`[data-anker="${a}"]`);if(x){await x.evaluate(e=>e.click());await p.waitForTimeout(500)}}
 await p.waitForSelector('#komm-maquette.teamapp');await p.waitForTimeout(1200);await p.evaluate(t=>{document.documentElement.setAttribute('data-theme',t);document.documentElement.style.scrollBehavior='auto'},th);for(const x of await p.locator('.nbell-ruf-x').all())await x.click().catch(()=>0);
 const tap=async l=>{await l.scrollIntoViewIfNeeded({timeout:3000});t?await l.tap({timeout:3000}):await l.click({timeout:3000})};const log=[];
 try{
  await tap(p.locator('[data-anker="team.zeile.team"]').first());await p.waitForTimeout(800);
  const rb=p.locator('#komm-maquette .m:not(.me) .react-btn').last();log.push('react-btn '+await rb.count());
  await rb.evaluate(e=>e.scrollIntoView({block:'center'}));await rb.dispatchEvent('click');await p.waitForTimeout(600);
  const menu=await p.evaluate(()=>{const m=[...document.querySelectorAll('#komm-maquette .km-menu')].find(e=>e.getClientRects().length);if(!m)return 'PAS DE MENU';m.scrollIntoView({block:'nearest'});const q=m.getBoundingClientRect();const W=innerWidth,H=innerHeight;const its=[...m.querySelectorAll('button')].map(e=>{const r=e.getBoundingClientRect();const c=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return (e.textContent.trim()||'?').slice(0,14)+' '+Math.round(r.width)+'x'+Math.round(r.height)+(e.contains(c)?'':' COUV')});return 'menu '+Math.round(q.left)+','+Math.round(q.top)+' '+Math.round(q.width)+'x'+Math.round(q.height)+(q.right>W+1||q.left<-1?' HORS-X':'')+(q.bottom>H+1||q.top<-1?' HORS-Y':'')+' | '+its.join(', ')});log.push(menu);
  if([390,1440].includes(w))await p.screenshot({path:`${process.env.S}/mk-menu-${th}-${w}.png`});
  const mk=p.locator('[data-anker="team.markieren"]');if(await mk.count()){await tap(mk.first());await p.waitForTimeout(800);log.push('markiert')}else log.push('PAS DE Markieren');
  await p.locator('[data-anker="team.rail.set"]').first().evaluate(e=>e.click());await p.waitForTimeout(700);
  await tap(p.locator('[data-anker="team.set.markiert"]').first());await p.waitForTimeout(900);
  log.push('liste '+await p.evaluate(()=>{const W=innerWidth;const rows=[...document.querySelectorAll('#komm-maquette .km-markiert')].filter(e=>e.getClientRects().length);const em=document.querySelector('#komm-maquette .empty-l');return rows.length+' lignes'+(em&&em.getClientRects().length?' vide:"'+em.textContent.trim().slice(0,30)+'"':'')+' '+rows.slice(0,2).map(r=>{const q=r.getBoundingClientRect();const ib=r.querySelector('.ib');const iq=ib&&ib.getBoundingClientRect();let z='';if(ib){let ok=0;const cx=iq.left+iq.width/2,cy=iq.top+iq.height/2;for(const dx of [-21,0,21])for(const dy of [-21,0,21]){const hh=document.elementFromPoint(cx+dx,cy+dy);if(hh&&(ib===hh||ib.contains(hh)))ok++}z=' Entfernen '+Math.round(iq.width)+'x'+Math.round(iq.height)+' zone '+ok+'/9'}return Math.round(q.width)+'x'+Math.round(q.height)+(q.right>W+1?' HORS':'')+z+' txt:'+r.textContent.trim().slice(0,30)}).join(' ; ')}));
  if([390,1440].includes(w))await p.screenshot({path:`${process.env.S}/mk-liste-${th}-${w}.png`});
 }catch(e){log.push('ERR '+e.message.split('\n')[0].slice(0,100))}
 console.log(th,w+'x'+h,log.join(' · '),fe.length?'PAGEERR '+fe[0].slice(0,50):'');await ctx.close()}
await b.close()})();
