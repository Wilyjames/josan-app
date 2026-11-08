const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const th of ['light','dark'])for(const [w,h] of [[320,568],[390,844],[844,390],[768,1024],[1440,900]]){const t=w<1024||h<500;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE'});const p=await ctx.newPage();
 await p.goto('http://localhost:5242/?dev=dispo&welt=komm',{waitUntil:'domcontentloaded'});await p.waitForSelector('.pw-tile, .side-grp-items',{timeout:120000});
 if(await p.$('.pw-tile'))await p.$eval('.pw-tile',e=>e.click());await p.waitForSelector('[data-view="showroom"]',{state:'attached'});await p.$eval('[data-view="showroom"]',e=>e.click());await p.waitForTimeout(600);
 for(const a of ['zentrale.kommunikation.showroom','zentrale.kommunikation.team.showroom']){const x=await p.$(`[data-anker="${a}"]`);if(x){await x.evaluate(e=>e.click());await p.waitForTimeout(500)}}
 await p.waitForSelector('#komm-maquette.teamapp');await p.waitForTimeout(1200);await p.evaluate(t=>document.documentElement.setAttribute('data-theme',t),th);for(const x of await p.locator('.nbell-ruf-x').all())await x.click().catch(()=>0);
 const tapXY=async(x,y)=>t?p.touchscreen.tap(x,y):p.mouse.click(x,y);
 const log=[];try{
 const z=p.locator('[data-anker="team.zeile.team"]').first();await z.evaluate(e=>e.scrollIntoView({block:'center'}));const zb=await z.boundingBox();await tapXY(zb.x+zb.width/2,zb.y+zb.height/2);await p.waitForTimeout(900);
 // toutes mes bulles : heure ∩ chev
 log.push(await p.evaluate(()=>{let n=0,ov=0,ex='';for(const m of document.querySelectorAll('#komm-maquette .m.me')){const c=m.querySelector('.chev');const tm=[...m.querySelectorAll('*')].find(e=>!e.childElementCount&&/^\d\d:\d\d/.test(e.textContent.trim()));if(!c||!tm)continue;n++;const a=c.getBoundingClientRect(),q=tm.getBoundingClientRect();if(a.width&&Math.min(a.right,q.right)>Math.max(a.left,q.left)&&Math.min(a.bottom,q.bottom)>Math.max(a.top,q.top)){ov++;ex=ex||m.textContent.trim().slice(0,20)}}const c=document.querySelector('#komm-maquette .m .chev');const cs=getComputedStyle(c);return 'mes bulles '+n+' heure∩⌄ '+ov+(ex?' ex «'+ex+'»':'')+' ; chev display '+cs.display+' op '+cs.opacity}));
 // tap au doigt sur ⌄ d'une bulle reçue, au bord de la zone 44 (centre+18,+0)
 const ch=p.locator('#komm-maquette .m:not(.me) .chev').last();await ch.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(200);const cb=await ch.boundingBox();
 if(!cb||!cb.width){log.push('⌄ invisible')}else{const cx=cb.x+cb.width/2,cy=cb.y+cb.height/2;
  const pts=[[0,0],[-18,0],[18,0],[0,-18],[0,18]];const hits=await p.evaluate(([cx,cy,pts])=>pts.map(([dx,dy])=>{const e=document.elementFromPoint(cx+dx,cy+dy);return e&&e.closest('.chev')?1:0}).join(''),[cx,cy,pts]);
  await tapXY(cx+18,cy+0);await p.waitForTimeout(500);const open=await p.locator('#komm-maquette .km-menu').filter({visible:true}).count();
  const mb=open?await p.evaluate(()=>{const m=[...document.querySelectorAll('#komm-maquette .km-menu')].find(e=>e.getClientRects().length);const q=m.getBoundingClientRect();const rx=[...m.querySelectorAll('.rx button')].map(b=>{const r=b.getBoundingClientRect();return Math.round(r.width)+'x'+Math.round(r.height)});const ls=[...m.querySelectorAll(':scope>button')].map(b=>Math.round(b.getBoundingClientRect().height));const hors=q.right>innerWidth+1||q.left<-1||q.bottom>innerHeight+1||q.top<-1;return 'menu '+Math.round(q.width)+'x'+Math.round(q.height)+(hors?' HORS':'')+' rx '+[...new Set(rx)].join(',')+' lignes '+[...new Set(ls)].join(',')}):'';
  log.push('⌄ '+Math.round(cb.width)+'x'+Math.round(cb.height)+' zone '+hits+' tap(+18) menu='+open+' '+mb);
  if(open&&[390,844].includes(w))await p.screenshot({path:`${process.env.S}/menu-${th}-${w}x${h}.png`})}
 }catch(e){log.push('ERR '+e.message.split('\n')[0].slice(0,100))}
 console.log(th,w+'x'+h,log.join(' · '));await ctx.close()}
await b.close()})();
