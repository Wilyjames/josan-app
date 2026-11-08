const {chromium}=require('playwright');
const SZ=[[320,568],[360,640],[390,844],[430,932],[667,375],[768,1024],[844,390],[1024,768],[1280,800],[1440,900]];
(async()=>{const b=await chromium.launch();
for(const th of ['light','dark'])for(const [w,h] of SZ){const t=w<1024||h<500;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE',timezoneId:'Europe/Berlin'});
 if(th==='dark')await ctx.addInitScript(()=>{const f=()=>{if(document.documentElement.getAttribute('data-theme')!=='dark')document.documentElement.setAttribute('data-theme','dark')};const go=()=>{f();new MutationObserver(f).observe(document.documentElement,{attributes:true})};document.documentElement?go():document.addEventListener('readystatechange',go,{once:true})});
 const p=await ctx.newPage();const fe=[];p.on('pageerror',e=>fe.push(e.message));
 await p.goto('http://localhost:5234/ma/heute?dev=ma&welt=palette&mid=ma-13');await p.waitForSelector('.maapp');await p.waitForTimeout(2500);
 try{await p.waitForSelector('.nbell-ruf',{timeout:9000});await p.locator('.nbell-ruf-x').first().click({force:true});await p.waitForTimeout(300)}catch(e){}
 const tab=p.locator('.mx-tabbar button:has-text("Plan"), .mx-side nav button:has-text("Plan")').filter({visible:true}).first();t?await tab.tap():await tab.click();await p.waitForTimeout(900);
 const kpi=p.locator(".maapp button:has-text(\"Notfall\")").last();let log='';
 try{await kpi.scrollIntoViewIfNeeded();t?await kpi.tap():await kpi.click();await p.waitForTimeout(800);
  log=await p.evaluate(()=>{const s=[...document.querySelectorAll('.mx-sheet')].find(e=>e.getBoundingClientRect().height>20);if(!s)return 'PAS DE FEUILLE';const q=s.getBoundingClientRect();const W=innerWidth,H=innerHeight;const par=s.parentElement.className;const bar=document.querySelector('.mx-tabbar');let barcov='';if(bar&&bar.getClientRects().length){const bq=bar.getBoundingClientRect();const c=document.elementFromPoint(bq.left+bq.width/2,bq.top+bq.height/2);barcov=c&&c.closest('.mx-tabbar')?' BARRE-DESSUS':' barre couverte'}
   const btns=[...s.querySelectorAll('button,a[href],input,select,textarea')].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();const c=document.elementFromPoint(r.left+r.width/2,Math.min(r.top+r.height/2,H-1));return (e.getAttribute('aria-label')||e.textContent.trim()||e.tagName).slice(0,14)+' '+Math.round(r.width)+'x'+Math.round(r.height)+(r.top>H?' (sous)':e.contains(c)?'':' COUV')+(r.right>W+1?' HORS':'')});
   return 'feuille '+Math.round(q.left)+','+Math.round(q.top)+' '+Math.round(q.width)+'x'+Math.round(q.height)+(q.right>W+1||q.left<-1?' HORS':'')+(q.bottom>H+1?' DÉPASSE-BAS':'')+' parent:'+String(par).slice(0,12)+barcov+' | '+btns.join(', ')});
  if([390,1440].includes(w))await p.screenshot({path:`${process.env.S}/bl-${th}-${w}.png`});
 }catch(e){log='ERR '+e.message.slice(0,90)}
 console.log(th,w+'x'+h,log,fe.length?'PAGEERR '+fe[0].slice(0,50):'');await ctx.close()}
await b.close()})();
