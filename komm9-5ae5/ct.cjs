const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const th of ['light','dark'])for(const [w,h] of [[390,844],[1440,900]]){const t=w<1024;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE'});const p=await ctx.newPage();
 await p.goto('http://localhost:5242/?dev=dispo&welt=komm',{waitUntil:'domcontentloaded'});await p.waitForSelector('.pw-tile, .side-grp-items',{timeout:120000});
 if(await p.$('.pw-tile'))await p.$eval('.pw-tile',e=>e.click());await p.waitForSelector('[data-view="showroom"]',{state:'attached'});await p.$eval('[data-view="showroom"]',e=>e.click());await p.waitForTimeout(600);
 for(const a of ['zentrale.kommunikation.showroom','zentrale.kommunikation.team.showroom']){const x=await p.$(`[data-anker="${a}"]`);if(x){await x.evaluate(e=>e.click());await p.waitForTimeout(500)}}
 await p.waitForSelector('#komm-maquette.teamapp');await p.waitForTimeout(1200);await p.evaluate(t=>document.documentElement.setAttribute('data-theme',t),th);for(const x of await p.locator('.nbell-ruf-x').all())await x.click().catch(()=>0);
 const rails=await p.evaluate(()=>[...document.querySelectorAll('[data-anker^="team.rail."]')].map(e=>e.getAttribute('data-anker')));const res={};
 for(const r of rails){await p.locator(`[data-anker="${r}"]`).first().evaluate(e=>e.click()).catch(()=>0);await p.waitForTimeout(700);
  const got=await p.evaluate(()=>{const P=c=>{const m=c.match(/[\d.]+/g)||[0,0,0,0];const col=c.startsWith('color(');let v=m.slice(col?0:0,3).map(Number);if(col)v=v.map(x=>x*255);const a=m.length>3?Number(m[3]):1;return [...v,isNaN(a)?1:a]};
   const L=v=>v.slice(0,3).map(x=>{x/=255;return x<=0.03928?x/12.92:((x+0.055)/1.055)**2.4}).reduce((s,x,i)=>s+x*[0.2126,0.7152,0.0722][i],0);
   const dark=document.documentElement.getAttribute('data-theme')==='dark';
   const bgOf=e=>{const st=[];for(let y=e;y;y=y.parentElement){const cs=getComputedStyle(y);if(cs.backgroundImage!=='none'&&!/gradient/.test(cs.backgroundImage)===false)return null;const c=P(cs.backgroundColor);if(c[3]>0){st.push(c);if(c[3]>=1)break}}let base=dark?[0,0,0]:[255,255,255];if(st.length&&st[st.length-1][3]>=1)base=st.pop().slice(0,3);for(const c of st.reverse())base=base.map((x,i)=>x*(1-c[3])+c[i]*c[3]);return base};
   const out=[];const RX=/^(DU|\d{1,3}|in \d+ Std\.?|Foto hochladen|offen|zugewiesen|Offen ?· ?\d+|[A-ZÄÖÜ]{2})$/;
   for(const e of document.querySelectorAll('#komm-maquette *')){if(!e.getClientRects().length)continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none')continue;const txt=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join('');if(!txt||!RX.test(txt))continue;const bg=bgOf(e);if(!bg)continue;let fg=P(cs.color);fg=fg.slice(0,3).map((x,i)=>x*fg[3]+bg[i]*(1-fg[3]));const k=(Math.max(L(fg),L(bg))+0.05)/(Math.min(L(fg),L(bg))+0.05);if(k<4.5)out.push(txt+'['+String(e.className).slice(0,12)+']:'+k.toFixed(2))}return [...new Set(out)].slice(0,8).join(' ')});
  if(got)res[r.replace('team.rail.','')]=got}
 console.log(th,w,JSON.stringify(res));await ctx.close()}
await b.close()})();
