const {chromium}=require('playwright');
const SZ=process.env.SZ?JSON.parse(process.env.SZ):[[320,568],[360,740],[390,844],[768,1024],[1280,800],[1440,900],[1920,1080]];
(async()=>{const b=await chromium.launch();
for(const th of ['light','dark'])for(const [w,h] of SZ){const t=w<1024;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE'});
 if(th==='dark')await ctx.addInitScript(()=>{const f=()=>{if(document.documentElement.getAttribute('data-theme')!=='dark')document.documentElement.setAttribute('data-theme','dark')};const go=()=>{f();new MutationObserver(f).observe(document.documentElement,{attributes:true})};document.documentElement?go():document.addEventListener('readystatechange',go,{once:true})});
 const p=await ctx.newPage();const tap=async l=>{await l.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(200);const bb=await l.boundingBox();t?await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2):await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(900)};
 const home=async tab=>{await p.goto('http://localhost:5243/ma/heute?dev=ma&welt=palette&mid=ma-13');await p.waitForSelector('.maapp');await p.waitForTimeout(2000);await p.evaluate(()=>document.documentElement.style.scrollBehavior='auto');try{await p.waitForSelector('.nbell-ruf',{timeout:4000});await tap(p.locator('.nbell-ruf-x').first())}catch(e){}await tap(p.locator(`.mx-tabbar button:has-text("${tab}"), .mx-side nav button:has-text("${tab}")`).filter({visible:true}).first())};
 const audit=()=>p.evaluate(()=>{const R=document.querySelector('.maapp .macontent')||document.querySelector('.maapp');const o={cut:new Set(),emo:new Set(),form:new Set(),code:new Set()};
  for(const e of R.querySelectorAll('*')){if(!e.getClientRects().length)continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;
   const own=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
   if(own&&e.scrollWidth>e.clientWidth+1&&cs.overflow!=='visible'&&cs.textOverflow!=='ellipsis')o.cut.add('«'+own.slice(0,22)+'» '+e.scrollWidth+'/'+e.clientWidth);
   if(own&&cs.overflow==='visible'&&e.parentElement){const pq=e.parentElement.getBoundingClientRect(),q=e.getBoundingClientRect();const pcs=getComputedStyle(e.parentElement);if(pcs.overflow!=='visible'&&(q.right>pq.right+1))o.cut.add('«'+own.slice(0,22)+'» dépasse le parent de '+Math.round(q.right-pq.right))}
   if(/^M-[\w]+-\d{3}$/.test(own)||/^M-/.test(own)&&own.length<16){const q=e.getBoundingClientRect();const box=e.closest('[class*=tile],[class*=kach],[class*=mx-mt],li,button')||e.parentElement;const bq=box.getBoundingClientRect();o.code.add(own+' '+Math.round(q.width)+'/'+Math.round(bq.width)+(q.right>bq.right+1||e.scrollWidth>e.clientWidth+1?' DÉBORDE':'')+(cs.textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth+1?' (…)':''))}
   if(own&&/\p{Extended_Pictographic}/u.test(own))o.emo.add(own.slice(0,12)+'@'+cs.fontSize+'['+String(e.className).slice(0,14)+']');
   if(e.matches('select,input,textarea')){const q=e.getBoundingClientRect();const ty=e.tagName==='SELECT'?'SELECT-NATIF':e.type;o.form.add(ty+' '+Math.round(q.width)+'x'+Math.round(q.height)+(q.height<44&&!['checkbox','radio','hidden','file'].includes(e.type)?' <44':'')+(cs.appearance==='auto'&&!['checkbox','radio'].includes(e.type)?' appearance:auto':''))}}
  const f=k=>o[k].size?' '+k.toUpperCase()+':'+[...o[k]].slice(0,6).join(' | '):'';return (f('cut')+f('code')+f('emo')+f('form')).trim()||'ok'});
 const log=[];try{
  await home('Tank');log.push('TANK '+await audit());
  const nn=p.locator('.maapp [data-a="tkNew"]').filter({visible:true}).first();if(await nn.count()){await tap(nn);log.push('NEU '+await audit());if([320,390,1440].includes(w))await p.screenshot({path:`${process.env.S}/neu-${th}-${w}.png`,fullPage:true})}
  await home('Material');log.push('MATERIAL '+await audit());if([320,360,1440].includes(w))await p.screenshot({path:`${process.env.S}/mat-${th}-${w}.png`,fullPage:true});
 }catch(e){log.push('ERR '+e.message.split('\n')[0].slice(0,90))}
 console.log(th,w+'x'+h,log.join(' ‖ '));await ctx.close()}await b.close()})();
