const {chromium}=require('playwright');
const SZ=process.env.SZ?JSON.parse(process.env.SZ):[[320,568],[390,844],[768,1024],[1440,900]];
(async()=>{const b=await chromium.launch();
for(const th of ['light','dark'])for(const [w,h] of SZ){const t=w<1024;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE',timezoneId:'Europe/Berlin'});const p=await ctx.newPage();const fe=[];p.on('pageerror',e=>fe.push(e.message));
 await p.goto('http://localhost:5244/?dev=dispo&welt=komm',{waitUntil:'domcontentloaded'});await p.waitForSelector('.pw-tile, .side-grp-items',{timeout:120000});
 if(await p.$('.pw-tile'))await p.$eval('.pw-tile',e=>e.click());await p.waitForSelector('[data-view="showroom"]',{state:'attached'});await p.$eval('[data-view="showroom"]',e=>e.click());await p.waitForTimeout(600);
 for(const a of ['zentrale.kommunikation.showroom','zentrale.kommunikation.team.showroom']){const x=await p.$(`[data-anker="${a}"]`);if(x){await x.evaluate(e=>e.click());await p.waitForTimeout(500)}}
 await p.waitForSelector('#komm-maquette.teamapp');await p.waitForTimeout(1200);await p.evaluate(t=>document.documentElement.setAttribute('data-theme',t),th);for(const x of await p.locator('.nbell-ruf-x').all())await x.click().catch(()=>0);
 const tap=async(loc)=>{await loc.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(150);const bb=await loc.boundingBox();if(!bb||bb.width<1||bb.height<1)throw new Error('cible invisible '+JSON.stringify(bb));const x=bb.x+bb.width/2,y=bb.y+bb.height/2;const hit=await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e?String(e.className||e.tagName).slice(0,20):'null'},[x,y]);t?await p.touchscreen.tap(x,y):await p.mouse.click(x,y);return hit};
 const log=[];
 try{
  const zeilen=await p.evaluate(()=>[...document.querySelectorAll('[data-anker^="team.zeile."]')].map(e=>e.getAttribute('data-anker')).slice(0,12));
  const z=zeilen.find(a=>/team\.zeile\.(team|ganz)/.test(a))||'team.zeile.alle';await tap(p.locator(`[data-anker="${z}"]`).first());await p.waitForTimeout(800);log.push('fil '+z);
  // ⋮ du fil
  const menuBtn=p.locator('#komm-maquette [aria-label="Menü"], #komm-maquette [aria-label*="Mehr"], #komm-maquette [data-anker*="menue"]').last();await tap(menuBtn);await p.waitForTimeout(500);
  const item=p.locator('#komm-maquette :is(button,[role=menuitem]):has-text("Umfrage erstellen")').first();await tap(item);await p.waitForTimeout(700);log.push('form ouverte');
  const fr=await p.evaluate(()=>{const f=document.querySelector('.km-umfrage');const q=f.getBoundingClientRect();const W=innerWidth;const ins=[...f.querySelectorAll('input,button,label')].map(e=>{const r=e.getBoundingClientRect();return Math.round(r.width)+'x'+Math.round(r.height)});return {box:[Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)],hors:q.right>W+1||q.left<-1,els:ins.join(' ')}});log.push('form '+JSON.stringify(fr));log.push('right '+await p.evaluate(()=>{const f=document.querySelector('.km-umfrage');const r=f&&f.closest('.right');if(!r)return '-';const q=r.getBoundingClientRect(),a=r.parentElement.getBoundingClientRect();return Math.round(q.left)+'-'+Math.round(q.right)+' déborde '+Math.round(q.right-a.right)}));
  await p.locator('[data-anker="team.umfrage.frage"]').fill('Treffpunkt Freitag?');await p.locator('[data-anker="team.umfrage.neu.0"]').fill('Halle 1');await p.locator('[data-anker="team.umfrage.neu.1"]').fill('Baustelle');await p.waitForTimeout(200);
  if(th==='dark'&&w===390)await p.screenshot({path:`${process.env.S}/uf-form-${th}-${w}.png`});
  await tap(p.locator('[data-anker="team.umfrage.senden"]'));await p.waitForTimeout(1200);
  const n=await p.locator('[data-anker="team.umfrage"]').count();log.push('umfragen '+n);
  if(n){const pl=p.locator('[data-anker="team.umfrage"]').last();await pl.scrollIntoViewIfNeeded();
   const geo=await pl.evaluate(e=>{const q=e.getBoundingClientRect();const W=innerWidth;const os=[...e.querySelectorAll('.opt')].map(o=>{const r=o.getBoundingClientRect();const hh=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return Math.round(r.width)+'x'+Math.round(r.height)+(o.contains(hh)?'':'(couvert:'+String(hh&&hh.className).slice(0,12)+')')});return {box:[Math.round(q.left),Math.round(q.width)],hors:q.right>W+1,opts:os.join(' ')}});log.push('poll '+JSON.stringify(geo));
   const o0=pl.locator('[data-anker="team.umfrage.option.0"]');await tap(o0);await p.waitForTimeout(800);log.push('vote mine='+await o0.getAttribute('aria-pressed'));
   if(th==='dark'&&w===390)await p.screenshot({path:`${process.env.S}/uf-vote-${th}-${w}.png`});
   const fin=p.locator('[data-anker="team.umfrage.ende"]').last();if(await fin.count()){await tap(fin);await p.waitForTimeout(800);log.push('fin: '+await p.locator('[data-anker="team.umfrage"]').last().locator('.h').innerText())}else log.push('pas de bouton fin');
   const ctr=await pl.evaluate(e=>{const L=c=>{const m=c.match(/[\d.]+/g).slice(0,3).map(Number).map(x=>/color\(/.test(c)?x*255:x);return m.map(x=>{x/=255;return x<=0.03928?x/12.92:((x+0.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[0.2126,0.7152,0.0722][i],0)};const bg=x=>{for(let y=x;y;y=y.parentElement){const c=getComputedStyle(y).backgroundColor;if(!/rgba\(0, 0, 0, 0\)|transparent/.test(c)&&!/, 0\)$/.test(c))return c}return 'rgb(255,255,255)'};const low=[];for(const el of e.querySelectorAll('*')){if(!el.childElementCount&&el.textContent.trim()){const a=L(getComputedStyle(el).color),bb=L(bg(el));const k=(Math.max(a,bb)+0.05)/(Math.min(a,bb)+0.05);if(k<4.5)low.push(el.textContent.trim().slice(0,12)+':'+k.toFixed(1))}}return low.join('|')||'ok'});log.push('contraste '+ctr);
   if(th==='dark'&&w===390)await p.screenshot({path:`${process.env.S}/uf-fin-${th}-${w}.png`});
  }
 }catch(e){log.push('ERREUR '+e.message.split('\n')[0].slice(0,120))}
 console.log(th,w+'x'+h,log.join(' · '),fe.length?'PAGEERR '+fe[0].slice(0,60):'');await ctx.close()}
await b.close()})();
