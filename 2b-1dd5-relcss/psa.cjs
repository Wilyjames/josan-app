const {chromium}=require('playwright');
const SZ=[[320,568],[390,844],[667,375],[768,1024],[1024,768],[1280,800],[1440,900]];
(async()=>{const b=await chromium.launch();
for(const th of ['light','dark'])for(const [w,h] of SZ){const t=w<1024||h<500;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE'});
 if(th==='dark')await ctx.addInitScript(()=>{const f=()=>{if(document.documentElement.getAttribute('data-theme')!=='dark')document.documentElement.setAttribute('data-theme','dark')};const go=()=>{f();new MutationObserver(f).observe(document.documentElement,{attributes:true})};document.documentElement?go():document.addEventListener('readystatechange',go,{once:true})});
 const p=await ctx.newPage();let log=[];
 try{await p.goto('http://localhost:5245/ma/heute?dev=ma&welt=palette&mid=ma-13');await p.waitForSelector('.maapp');await p.waitForTimeout(2500);await p.evaluate(()=>document.documentElement.style.scrollBehavior='auto');
  try{await p.waitForSelector('.nbell-ruf',{timeout:9000});const x=p.locator('.nbell-ruf-x').first();const bb=await x.boundingBox();t?await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2):await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(300)}catch(e){}
  const tapAt=async(x,y)=>{t?await p.touchscreen.tap(x,y):await p.mouse.click(x,y)};
  const L=p.locator('.mx-tabbar button:has-text("Plan"), .mx-side nav button:has-text("Plan")').filter({visible:true}).first();let bb=await L.boundingBox();await tapAt(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(900);
  // ouvrir une Schicht si la PSA n'est pas visible (mobile : feuille)
  let s=p.locator('.maapp summary:has-text("PSA")').filter({visible:true}).first();
  if(!await s.count()){const c=p.locator('.maapp .mx-sc-m').first();await c.evaluate(e=>e.scrollIntoView({block:'center'}));bb=await c.boundingBox();await tapAt(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(900);s=p.locator('.maapp summary:has-text("PSA")').filter({visible:true}).first()}
  if(!await s.count()){log.push('PSA absente');throw 0}
  await s.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(200);bb=await s.boundingBox();
  const info=await s.evaluate(e=>{const q=e.getBoundingClientRect();const a=getComputedStyle(e,'::after');const tt=e.querySelector('b,span,strong')||e;return {h:Math.round(q.height),w:Math.round(q.width),after:a.content==='none'?'-':a.width+'x'+a.height,rog:tt.scrollWidth>tt.clientWidth+1}});
  log.push('summary '+info.w+'x'+info.h+' after '+info.after+(info.rog?' ROGNÉ':''));
  const res=[];for(const dy of [-21,-11,0,11,21]){const x=bb.x+bb.width/2,y=bb.y+bb.height/2+dy;const open0=await s.evaluate(e=>e.parentElement.open);await tapAt(x,y);await p.waitForTimeout(250);const open1=await s.evaluate(e=>e.parentElement.open);res.push((dy>0?'+':'')+dy+':'+(open0!==open1?'ok':'RATÉ'));if(open1)await s.evaluate(e=>{e.parentElement.open=false});await p.waitForTimeout(100)}
  log.push('taps '+res.join(' '));
  if([390,1440].includes(w))await p.screenshot({path:`${process.env.S}/psa-${th}-${w}.png`});
 }catch(e){if(e)log.push('ERR '+String(e.message||e).split('\n')[0].slice(0,80))}
 console.log(th,w+'x'+h,log.join(' · '));await ctx.close()}
await b.close()})();
