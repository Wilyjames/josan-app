const {chromium}=require('playwright');
const SZ=process.env.SZ?JSON.parse(process.env.SZ):[[320,568],[360,640],[375,667],[390,844],[414,896],[430,932],[480,800],[600,960],[667,375],[768,1024],[820,1180],[844,390],[1024,768],[1180,820],[1280,800],[1440,900]];
const PORT=process.env.PORT||5228;
(async()=>{const b=await chromium.launch();
for(const th of ['light','dark'])for(const [w,h] of SZ){const t=w<1024||h<500;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE',timezoneId:'Europe/Berlin'});
 if(th==='dark')await ctx.addInitScript(()=>{const f=()=>{if(document.documentElement.getAttribute('data-theme')!=='dark')document.documentElement.setAttribute('data-theme','dark')};const go=()=>{f();new MutationObserver(f).observe(document.documentElement,{attributes:true})};document.documentElement?go():document.addEventListener('readystatechange',go,{once:true})});
 const p=await ctx.newPage();const fe=[];p.on('pageerror',e=>fe.push(e.message));
 await p.goto(`http://localhost:${PORT}/?dev=dispo&fakeerr=1`,{waitUntil:'domcontentloaded'});await p.waitForTimeout(5000);
 const adm=p.getByText('Administrator',{exact:true}).first();if(await adm.count()){await adm.click();await p.waitForTimeout(3500)}
 await p.evaluate(()=>document.documentElement.style.scrollBehavior='auto');
 for(const x of await p.locator('.nbell-ruf-x').all())await x.click().catch(()=>0);
 const bell=p.locator('button.nbell').filter({visible:true}).first();let log=[];
 try{t?await bell.tap():await bell.click();await p.waitForTimeout(1200);
  const er=p.locator('.nc-erreichbarkeit').first();log.push('erreich '+(await er.count()));
  const m=async(lbl)=>await p.evaluate(()=>{const W=innerWidth;const o=[];const pan=document.querySelector('.nbell-panel')||document.body;const pq=pan.getBoundingClientRect();o.push('panneau '+Math.round(pq.left)+'-'+Math.round(pq.right)+'x'+Math.round(pq.height)+(pq.right>W+1||pq.left<-1?' HORS':''));
   const s=document.querySelector('.nc-erreichbarkeit>summary');if(s){const q=s.getBoundingClientRect();const c=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);const a=getComputedStyle(s,'::after').content;o.push('summary '+Math.round(q.width)+'x'+Math.round(q.height)+(s.contains(c)||c===s?'':' COUVERT←'+String(c&&c.className).slice(0,14))+' chev'+a+' fs'+getComputedStyle(s).fontSize)}
   const hs=[...document.querySelectorAll('.nc-gruppe-h')].filter(e=>e.getClientRects().length);o.push('gruppen '+hs.length);
   for(const e of hs.slice(0,3)){const q=e.getBoundingClientRect();const c=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);const kids=[...e.children].filter(k=>k.getClientRects().length).map(k=>{const r=k.getBoundingClientRect();return (k.className||k.tagName).toString().slice(0,10)+'@'+Math.round(r.left-q.left)+','+Math.round(r.top-q.top)+'w'+Math.round(r.width)+(r.right>q.right+1?'!DEB':'')+(k.scrollWidth>k.clientWidth+1&&getComputedStyle(k).overflow!=='visible'?'!ROG':'')});o.push(Math.round(q.width)+'x'+Math.round(q.height)+(e.contains(c)?'':' COUV')+'['+kids.join(' ')+']')}
   return o.join(' · ')});
  log.push(await m());
  if(await er.count()){const s=p.locator('.nc-erreichbarkeit>summary').first();await s.scrollIntoViewIfNeeded();t?await s.tap():await s.click();await p.waitForTimeout(500);log.push('ouvert='+await er.evaluate(e=>e.open)+' '+await er.evaluate(e=>{const q=e.getBoundingClientRect();const x=e.querySelector('.nc-x');return Math.round(q.height)+(x?' ncx '+Math.round(x.getBoundingClientRect().width)+(x.scrollWidth>x.clientWidth+1?' ROG':''):'')}))}
  if([390,1440].includes(w)){await p.screenshot({path:`${process.env.S}/hf-${th}-${w}.png`})}
 }catch(e){log.push('ERR '+e.message.split('\n')[0].slice(0,100))}
 console.log(th,w+'x'+h,log.join(' | '),fe.length?'PAGEERR '+fe[0].slice(0,50):'');await ctx.close()}
await b.close()})();
