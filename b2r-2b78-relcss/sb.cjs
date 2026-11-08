const {chromium}=require('playwright');
const SZ=process.env.SZ?JSON.parse(process.env.SZ):[[320,568],[390,844],[430,932],[667,375],[768,1024],[1024,768],[1440,900]];
(async()=>{const b=await chromium.launch();
for(const th of (process.env.TH?[process.env.TH]:['light','dark']))for(const [w,h] of SZ){const t=w<1024||h<500;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE',timezoneId:'Europe/Berlin'});
 if(th==='dark')await ctx.addInitScript(()=>{const f=()=>{if(document.documentElement.getAttribute('data-theme')!=='dark')document.documentElement.setAttribute('data-theme','dark')};const go=()=>{f();new MutationObserver(f).observe(document.documentElement,{attributes:true})};document.documentElement?go():document.addEventListener('readystatechange',go,{once:true})});
 const p=await ctx.newPage();const fe=[];p.on('pageerror',e=>fe.push(e.message));
 await p.goto('http://localhost:5238/ma/heute?dev=ma&welt=palette&mid=ma-13');await p.waitForSelector('.maapp');await p.waitForTimeout(2500);await p.evaluate(()=>document.documentElement.style.scrollBehavior='auto');
 try{await p.waitForSelector('.nbell-ruf',{timeout:9000});await p.locator('.nbell-ruf-x').first().click({force:true});await p.waitForTimeout(300)}catch(e){}
 const tap=async l=>{await l.scrollIntoViewIfNeeded({timeout:3000});t?await l.tap({timeout:3000}):await l.click({timeout:3000})};
 const goTeam=async()=>{await tap(p.locator('.mx-tabbar button:has-text("Team"), .mx-side nav button:has-text("Team")').filter({visible:true}).first());await p.waitForTimeout(900)};
 const res=[];
 for(const [nom,sel] of [['Brett','.maapp :is(button,[role=button],a):has-text("Schwarzes Brett")'],['Sakra','.maapp :text("Sakra-Kanal")'],['Gruppe','.maapp :text("Unterweisung Gleisbereich")']]){
  try{const zb=p.locator('.maapp [aria-label="Zurück"]').filter({visible:true}).first();if(await zb.count()){await tap(zb);await p.waitForTimeout(600)}await goTeam();const l=p.locator(sel).filter({visible:true}).first();if(!await l.count()){res.push(nom+':absent');continue}await tap(l);await p.waitForTimeout(1000);
   const m=await p.evaluate(({tact})=>{const W=innerWidth,H=innerHeight;const o=new Set();const root=document.querySelector('.maapp .macontent')||document.querySelector('.maapp');if(document.documentElement.scrollWidth>W+1)o.add('PAGE-sw'+document.documentElement.scrollWidth);
    for(const e of root.querySelectorAll('*')){if(!e.getClientRects().length||e.closest('.nbell-ruf'))continue;const q=e.getBoundingClientRect();const cs=getComputedStyle(e);let cl=false;for(let y=e.parentElement;y&&y!==document.body;y=y.parentElement){if(getComputedStyle(y).overflowX!=='visible'){const rr=y.getBoundingClientRect();if(q.right>rr.right+1||q.left<rr.left-1)cl=true;break}}
     if(q.width&&(q.right>W+1||q.left<-1)&&!cl&&!(e instanceof SVGElement))o.add('HORS '+String(e.className).slice(0,14)+' '+Math.round(q.left)+'-'+Math.round(q.right));
     if(!e.childElementCount&&e.textContent.trim()&&e.scrollWidth>e.clientWidth+1&&cs.overflow!=='visible'&&cs.textOverflow!=='ellipsis')o.add('ROGNÉ '+e.textContent.trim().slice(0,14));
     if(tact&&e.matches('button,a[href],[role=button],input,textarea,select')&&!e.disabled&&q.top<H&&q.bottom>0&&(q.width<44||q.height<44)){let ok=0;const cx=q.left+q.width/2,cy=q.top+q.height/2;for(const dx of [-21,0,21])for(const dy of [-21,0,21]){const hh=document.elementFromPoint(cx+dx,cy+dy);if(hh&&(e===hh||e.contains(hh)))ok++}if(ok<7)o.add('PETIT '+(e.getAttribute('aria-label')||e.textContent.trim()||e.className).toString().slice(0,12)+' '+Math.round(q.width)+'x'+Math.round(q.height)+' '+ok+'/9')}}
    const h=document.querySelector('.maapp .mx-ch-h, .maapp .mx-top');return (h?'entête:'+(h.textContent.trim().slice(0,24))+' ':'')+[...o].slice(0,8).join('; ')},{tact:t});
   res.push(nom+' ['+m+']');if([390,1440].includes(w))await p.screenshot({path:`${process.env.S}/sb-${nom}-${th}-${w}.png`});
  }catch(e){res.push(nom+':ERR '+e.message.split('\n')[0].slice(0,80))}}
 console.log(th,w+'x'+h,res.join(' ‖ '),fe.length?'PAGEERR '+fe[0].slice(0,50):'');await ctx.close()}
await b.close()})();
