const {chromium}=require('playwright');const mess=require('./mess.js');
const SZ=process.env.SZ?JSON.parse(process.env.SZ):[[320,568],[390,844],[667,375],[768,1024],[1024,768],[1440,900]];
(async()=>{const b=await chromium.launch();
for(const th of (process.env.TH?[process.env.TH]:['light','dark']))for(const [w,h] of SZ){const t=w<1024||h<500;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE',timezoneId:'Europe/Berlin'});
 if(th==='dark')await ctx.addInitScript(()=>{const f=()=>{if(document.documentElement.getAttribute('data-theme')!=='dark')document.documentElement.setAttribute('data-theme','dark')};const go=()=>{f();new MutationObserver(f).observe(document.documentElement,{attributes:true})};document.documentElement?go():document.addEventListener('readystatechange',go,{once:true})});
 const p=await ctx.newPage();const fe=[];p.on('pageerror',e=>fe.push(e.message));const log=[];
 const tap=async l=>{await l.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(150);const bb=await l.boundingBox();if(!bb)throw new Error('invisible');t?await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2):await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2)};
 const ouvrir=async()=>{await tap(p.locator('.mx-tabbar button:has-text("Team"), .mx-side nav button:has-text("Team")').filter({visible:true}).first());await p.waitForTimeout(900);await tap(p.locator('.maapp [data-anker="ma-einreichen"]').filter({visible:true}).first());await p.waitForTimeout(900)};
 try{await p.goto('http://localhost:5241/ma/heute?dev=ma&welt=palette&mid=ma-13');await p.waitForSelector('.maapp');await p.waitForTimeout(2500);await p.evaluate(()=>document.documentElement.style.scrollBehavior='auto');
  try{await p.waitForSelector('.nbell-ruf',{timeout:9000});await p.locator('.nbell-ruf-x').first().tap({timeout:3000}).catch(()=>p.locator('.nbell-ruf-x').first().click({force:true}));await p.waitForTimeout(400)}catch(e){}
  await ouvrir();log.push('menu '+await mess(p,{tact:t,root:'[data-anker="ma-einreichen.blatt"]'}));if([390,1440].includes(w))await p.screenshot({path:`${process.env.S}/pc5-menu-${th}-${w}.png`});
  await tap(p.locator('[data-anker="ma-einreichen.blatt"] :is(button,[role=button],a):has-text("Krankmeldung")').first());await p.waitForTimeout(900);
  const dat=await p.evaluate(()=>({nat:document.querySelectorAll('.maapp input[type=date]').length,df:document.querySelectorAll('.maapp .mx-c2-dat').length}));
  log.push('krank (DatumFeld '+dat.df+') '+await mess(p,{tact:t,root:'[data-anker="ma-einreichen.blatt"]'}));if([390,1440].includes(w))await p.screenshot({path:`${process.env.S}/pc5-krank-${th}-${w}.png`});
 }catch(e){log.push('ERR '+e.message.split('\n')[0].slice(0,90))}
 console.log(th,w+'x'+h,log.join(' ‖ '),fe.length?'PAGEERR '+fe[0].slice(0,50):'');await ctx.close()}
await b.close()})();
