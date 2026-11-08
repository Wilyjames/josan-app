const {chromium}=require('playwright');const mess=require('./mess.js');
const SZ=process.env.SZ?JSON.parse(process.env.SZ):[[320,568],[390,844],[430,932],[667,375],[768,1024],[1024,768],[1440,900]];
(async()=>{const b=await chromium.launch();
for(const th of (process.env.TH?[process.env.TH]:['light','dark']))for(const [w,h] of SZ){const t=w<1024||h<500;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE',timezoneId:'Europe/Berlin'});
 if(th==='dark')await ctx.addInitScript(()=>{const f=()=>{if(document.documentElement.getAttribute('data-theme')!=='dark')document.documentElement.setAttribute('data-theme','dark')};const go=()=>{f();new MutationObserver(f).observe(document.documentElement,{attributes:true})};document.documentElement?go():document.addEventListener('readystatechange',go,{once:true})});
 const p=await ctx.newPage();const fe=[];p.on('pageerror',e=>fe.push(e.message));let log='';
 try{await p.goto('http://localhost:5240/ma/heute?dev=ma&welt=palette&mid=ma-13');await p.waitForSelector('.maapp');await p.waitForTimeout(2500);await p.evaluate(()=>document.documentElement.style.scrollBehavior='auto');
  try{await p.waitForSelector('.nbell-ruf',{timeout:9000});const x=p.locator('.nbell-ruf-x').first();t?await x.tap():await x.click();await p.waitForTimeout(300)}catch(e){}
  const av=p.locator('.maapp .mx-avb, .maapp .mx-side button.mx-me').filter({visible:true}).first();await av.scrollIntoViewIfNeeded();t?await av.tap():await av.click({force:true});await p.waitForTimeout(900);const pr=p.locator('.maapp .mx-row:has-text("Profil")').filter({visible:true}).first();if(await pr.count()&&t){await pr.tap();await p.waitForTimeout(1200)}else if(await pr.count()){await pr.click({force:true});await p.waitForTimeout(1200)}
  const titre=await p.evaluate(()=>{const h=document.querySelector('.maapp .macontent h1,.maapp .macontent h2,.maapp .mx-top');return h?h.textContent.trim().slice(0,30):'?'});
  log='['+titre+'] '+await mess(p,{tact:t});
  if([390,1440].includes(w)){await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${process.env.S}/pc1-${th}-${w}.png`,fullPage:true})}
 }catch(e){log='ERR '+e.message.split('\n')[0].slice(0,90)}
 console.log(th,w+'x'+h,log,fe.length?'PAGEERR '+fe[0].slice(0,50):'');await ctx.close()}
await b.close()})();
