const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const th of ['light','dark'])for(const [w,h] of [[320,568],[360,740],[844,390]]){const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,locale:'de-DE'});const p=await ctx.newPage();
 await p.goto('http://localhost:'+(process.env.PORT||5242)+'/?dev=dispo&welt=komm',{waitUntil:'domcontentloaded'});await p.waitForSelector('.pw-tile, .side-grp-items',{timeout:120000});
 if(await p.$('.pw-tile'))await p.$eval('.pw-tile',e=>e.click());await p.waitForSelector('[data-view="showroom"]',{state:'attached'});await p.$eval('[data-view="showroom"]',e=>e.click());await p.waitForTimeout(600);
 for(const a of ['zentrale.kommunikation.showroom','zentrale.kommunikation.team.showroom']){const x=await p.$(`[data-anker="${a}"]`);if(x){await x.evaluate(e=>e.click());await p.waitForTimeout(500)}}
 await p.waitForSelector('#komm-maquette.teamapp');await p.waitForTimeout(1200);await p.evaluate(t=>document.documentElement.setAttribute('data-theme',t),th);for(const x of await p.locator('.nbell-ruf-x').all())await x.click().catch(()=>0);
 const z=p.locator('[data-anker="team.zeile.team"]').first();await z.evaluate(e=>e.scrollIntoView({block:'center'}));const zb=await z.boundingBox();await p.touchscreen.tap(zb.x+zb.width/2,zb.y+zb.height/2);await p.waitForTimeout(1000);
 const r=await p.evaluate(()=>{const W=innerWidth;const ta=[...document.querySelectorAll('#komm-maquette textarea, #komm-maquette input[type=text]')].find(e=>e.getClientRects().length&&e.getBoundingClientRect().width);if(!ta)return 'pas de saisie';const q=ta.getBoundingClientRect();const o=['saisie '+Math.round(q.width)+'x'+Math.round(q.height)+' ph «'+ta.placeholder+'»'];
  // placeholder rogné ? mesure du texte
  const c=document.createElement('canvas').getContext('2d');const cs=getComputedStyle(ta);c.font=cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;const tw=c.measureText(ta.placeholder).width;const inner=ta.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);o.push('ph '+Math.round(tw)+'/'+Math.round(inner)+(tw>inner+1?' ROGNÉ':''));
  const zone=ta.closest('#typeRow')||ta.closest('.composer')||ta.parentElement.parentElement;let z=ta;for(let i=0;i<4&&z.parentElement;i++)z=z.parentElement;
  for(const e of z.querySelectorAll('*')){if(!e.getClientRects().length)continue;const r=e.getBoundingClientRect();if(r.right>W+1||r.left<-1){if(!e.closest('[style*=overflow],.typeRow,#typeRow'))o.push('HORS '+(e.getAttribute('aria-label')||e.textContent.trim()||e.className).toString().slice(0,16)+' '+Math.round(r.left)+'-'+Math.round(r.right))}if(!e.childElementCount&&e.textContent.trim()&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).textOverflow!=='ellipsis'&&getComputedStyle(e).overflow!=='visible')o.push('ROGNÉ «'+e.textContent.trim().slice(0,24)+'»')}
  const tr=document.querySelector('#typeRow');if(tr){const q2=tr.getBoundingClientRect();o.push('typeRow sw '+tr.scrollWidth+'/'+tr.clientWidth+' ox '+getComputedStyle(tr).overflowX)}
  return [...new Set(o)].slice(0,10).join(' ; ')});
 console.log(th,w+'x'+h,r);if(w===320)await p.screenshot({path:`${process.env.S}/saisie-${th}-320.png`});await ctx.close()}
await b.close()})();
