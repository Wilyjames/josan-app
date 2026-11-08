const {chromium}=require('playwright');const mess=require('./mess.js');
const SZ=process.env.SZ?JSON.parse(process.env.SZ):[[320,568],[360,740],[390,844],[430,932],[568,320],[667,375],[768,1024],[1024,768],[1440,900]];
(async()=>{const b=await chromium.launch();
for(const th of ['light','dark'])for(const [w,h] of SZ){const t=w<1024||h<500;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE',timezoneId:'Europe/Berlin'});
 if(th==='dark')await ctx.addInitScript(()=>{const f=()=>{if(document.documentElement.getAttribute('data-theme')!=='dark')document.documentElement.setAttribute('data-theme','dark')};const go=()=>{f();new MutationObserver(f).observe(document.documentElement,{attributes:true})};document.documentElement?go():document.addEventListener('readystatechange',go,{once:true})});
 const p=await ctx.newPage();const fe=[];p.on('pageerror',e=>fe.push(e.message));const log=[];
 const tap=async l=>{await l.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(200);const bb=await l.boundingBox();if(!bb)throw new Error('invisible');t?await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2):await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(900)};
 const nav=async n=>tap(p.locator(`.mx-tabbar button:has-text("${n}"), .mx-side nav button:has-text("${n}")`).filter({visible:true}).first());
 const home=async()=>{await p.goto('http://localhost:5243/ma/heute?dev=ma&welt=palette&mid=ma-13');await p.waitForSelector('.maapp',{timeout:90000});await p.waitForTimeout(2200);await p.evaluate(()=>document.documentElement.style.scrollBehavior='auto');try{await p.waitForSelector('.nbell-ruf',{timeout:5000});await tap(p.locator('.nbell-ruf-x').first())}catch(e){}};
 try{await home();await nav('Tank');
  log.push('TANK '+await mess(p,{tact:t}));
  log.push('titres '+await p.evaluate(()=>{const cs=[...document.querySelectorAll('.maapp .mx-tkc')].filter(e=>e.getClientRects().length);return cs.slice(0,4).map(c=>{const ti=c.querySelector('b,strong,.mx-tkc-t');const pa=c.querySelector('.mx-pill,.mx-st,[class*=pill],[class*=chip]');const tq=ti&&ti.getBoundingClientRect();const cut=ti&&ti.scrollWidth>ti.clientWidth+1;return '«'+(ti?ti.textContent.trim().slice(0,22):'?')+'» '+(tq?Math.round(tq.width):'')+(cut?(getComputedStyle(ti).textOverflow==='ellipsis'?'…':'ROGNÉ'):'')+(pa?' pastille '+Math.round(pa.getBoundingClientRect().width):'')}).join(' / ')}));
  if(w===320)await p.screenshot({path:`${process.env.S}/tank-${th}-320.png`});
  // Konto
  const k=p.locator('.maapp .mx-tkk').filter({visible:true}).first();if(await k.count()){await tap(k);
   log.push('KONTO '+await p.evaluate(()=>{const s=[...document.querySelectorAll('.mx-sheet.on,[role=dialog]')].find(e=>e.getBoundingClientRect().height>40);if(!s)return 'pas de feuille';const tx=s.innerText;const dd=(tx.match(/\d{2}\.\d{2}\.\.+/g)||[]).length;const ascii=(tx.match(/(^|\s)-\s?\d+,\d{2}/gm)||[]).length;const mins=(tx.match(/−\s?\d+,\d{2}/g)||[]).length;const ch=[...s.querySelectorAll('button,a')].find(e=>/Chat Kraftstoff/.test(e.textContent));let chl='∅';if(ch){const sp=[...ch.querySelectorAll('*')].find(e=>!e.childElementCount&&/Chat Kraftstoff/.test(e.textContent))||ch;const r=document.createRange();r.selectNodeContents(sp);chl=r.getClientRects().length+'l '+Math.round(ch.getBoundingClientRect().width)+'x'+Math.round(ch.getBoundingClientRect().height)}const x=[...s.querySelectorAll('button')].find(e=>/schlie/i.test((e.getAttribute('aria-label')||'')+e.textContent));const xq=x&&x.getBoundingClientRect();return 'date«..» '+dd+' ; ASCII- '+ascii+' ; U+2212 '+mins+' ; Chat '+chl+' ; Schließen '+(xq?Math.round(xq.width)+'x'+Math.round(xq.height):'∅')+' ; sheet '+Math.round(s.getBoundingClientRect().width)}));
   log.push('feuille '+await mess(p,{tact:t,root:'.mx-sheet.on'}));
   if([320,390,1440].includes(w))await p.screenshot({path:`${process.env.S}/konto-${th}-${w}.png`});
  }else log.push('KONTO ∅');
  await home();await nav('Material');log.push('MATERIAL '+await mess(p,{tact:t}));
  if([320,1440].includes(w))await p.screenshot({path:`${process.env.S}/material-${th}-${w}.png`});
 }catch(e){log.push('ERR '+e.message.split('\n')[0].slice(0,100))}
 console.log(th,w+'x'+h,log.join(' ‖ '),fe.length?'PAGEERR '+fe[0].slice(0,60):'');await ctx.close()}
await b.close()})();
