const {chromium}=require('playwright');
const SZ=process.env.SZ?JSON.parse(process.env.SZ):[[320,568],[390,844],[667,375],[768,1024],[1024,768],[1440,900],[1920,1080]];
const PORT=process.env.PORT||5235;
(async()=>{const b=await chromium.launch();
for(const th of (process.env.TH?[process.env.TH]:['light','dark']))for(const [w,h] of SZ){const t=w<1024||h<500;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE',timezoneId:'Europe/Berlin'});const p=await ctx.newPage();const fe=[];p.on('pageerror',e=>fe.push(e.message));
 await p.goto(`http://localhost:${PORT}/?dev=dispo&welt=komm`,{waitUntil:'domcontentloaded'});await p.waitForSelector('.pw-tile, .side-grp-items',{timeout:120000});
 if(await p.$('.pw-tile'))await p.$eval('.pw-tile',e=>e.click());await p.waitForSelector('[data-view="showroom"]',{state:'attached'});await p.$eval('[data-view="showroom"]',e=>e.click());await p.waitForTimeout(600);
 for(const a of ['zentrale.kommunikation.showroom','zentrale.kommunikation.team.showroom']){const x=await p.$(`[data-anker="${a}"]`);if(x){await x.evaluate(e=>e.click());await p.waitForTimeout(500)}}
 await p.waitForSelector('#komm-maquette.teamapp');await p.waitForTimeout(1200);await p.evaluate(t=>{document.documentElement.setAttribute('data-theme',t);document.documentElement.style.scrollBehavior='auto'},th);for(const x of await p.locator('.nbell-ruf-x').all())await x.click().catch(()=>0);
 const rails=await p.evaluate(()=>[...document.querySelectorAll('[data-anker^="team.rail."]')].map(e=>e.getAttribute('data-anker')));const out=[];
 for(const r of rails){const l=p.locator(`[data-anker="${r}"]`).first();try{await l.evaluate(e=>e.click());await p.waitForTimeout(700)}catch(e){out.push(r+':ERR');continue}
  const m=await p.evaluate(({tact})=>{const root=document.querySelector('#komm-maquette');const W=innerWidth,H=innerHeight;const L=c=>{const g=c.match(/[\d.]+/g);if(!g)return 1;const m=g.slice(0,3).map(Number).map(x=>/color\(/.test(c)?x*255:x);return m.map(x=>{x/=255;return x<=0.03928?x/12.92:((x+0.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[0.2126,0.7152,0.0722][i],0)};
   const bgOf=x=>{for(let y=x;y;y=y.parentElement){const cs=getComputedStyle(y);const c=cs.backgroundColor;if(cs.backgroundImage!=='none')return null;if(!/rgba\(0, 0, 0, 0\)|transparent/.test(c)&&!/, 0\)$/.test(c)){const a=c.match(/rgba?\(([^)]*)\)/);const al=a&&a[1].split(',')[3];if(al&&parseFloat(al)<0.9)continue;return c}}return getComputedStyle(document.documentElement).colorScheme==='dark'?'rgb(0,0,0)':'rgb(255,255,255)'};
   const low=new Set(),hors=new Set(),pet=new Set();
   for(const e of root.querySelectorAll('*')){if(!e.getClientRects().length)continue;const q=e.getBoundingClientRect();if(q.bottom<0||q.top>H)continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||parseFloat(cs.opacity)<0.5)continue;
    const txt=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join('');if(txt&&!e.closest('[disabled],[aria-disabled=true]')){const bg=bgOf(e);if(bg){const a=L(cs.color),bb=L(bg);const k=(Math.max(a,bb)+0.05)/(Math.min(a,bb)+0.05);if(k<4.5)low.add(txt.slice(0,14)+':'+k.toFixed(1))}}
    let cl=false;for(let y=e.parentElement;y&&y!==document.body;y=y.parentElement){if(getComputedStyle(y).overflowX!=='visible'){const rr=y.getBoundingClientRect();if(q.right>rr.right+1||q.left<rr.left-1)cl=true;break}}if(q.width&&(q.right>W+1||q.left<-1)&&!cl)hors.add(String(e.className).slice(0,14));
    if(tact&&e.matches('button,a[href],[role=button],input,select')&&!e.disabled&&(q.width<44||q.height<44)){const cx=q.left+q.width/2,cy=q.top+q.height/2;let ok=0;for(const dx of [-21,0,21])for(const dy of [-21,0,21]){const hh=document.elementFromPoint(cx+Math.max(-21,Math.min(21,dx)),cy+dy);if(hh&&(e===hh||e.contains(hh)))ok++}if(ok<7)pet.add((e.getAttribute('aria-label')||e.textContent.trim()||e.className).toString().slice(0,12)+' '+Math.round(q.width)+'x'+Math.round(q.height)+' '+ok+'/9')}}
   const f=root.querySelector('.km-fuss');let fs='';if(f&&f.getClientRects().length){const q=f.getBoundingClientRect();fs=' fuss h'+Math.round(q.height)}
   const tausch=/Schicht-Tausch/.test(root.textContent)?' [Schicht-Tausch]':'';
   return (low.size?' C<4.5:'+[...low].slice(0,6).join('|'):'')+(hors.size?' HORS:'+[...hors].slice(0,4).join('|'):'')+(pet.size?' PETIT:'+[...pet].slice(0,5).join('|'):'')+fs+tausch},{tact:t});
  out.push(r.replace('team.rail.','')+(m||' ok'))}
 console.log(th,w+'x'+h,out.join(' ‖ '),fe.length?'PAGEERR '+fe[0].slice(0,50):'');await ctx.close()}
await b.close()})();
