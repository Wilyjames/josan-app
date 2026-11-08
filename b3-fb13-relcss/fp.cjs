const {chromium}=require('playwright');
const SZ=process.env.SZ?JSON.parse(process.env.SZ):[[320,568],[360,640],[375,667],[390,844],[414,896],[430,932],[480,800],[600,960],[667,375],[768,1024],[820,1180],[844,390],[1024,768],[1180,820],[1280,800],[1440,900]];
const PORT=process.env.PORT||5230;
(async()=>{const b=await chromium.launch();
for(const th of (process.env.TH?[process.env.TH]:['light','dark']))for(const [w,h] of SZ){const t=w<1024||h<500;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE',timezoneId:'Europe/Berlin'});
 if(th==='dark')await ctx.addInitScript(()=>{const f=()=>{if(document.documentElement.getAttribute('data-theme')!=='dark')document.documentElement.setAttribute('data-theme','dark')};const go=()=>{f();new MutationObserver(f).observe(document.documentElement,{attributes:true})};document.documentElement?go():document.addEventListener('readystatechange',go,{once:true})});
 const p=await ctx.newPage();const fe=[];p.on('pageerror',e=>fe.push(e.message));
 await p.goto(`http://localhost:${PORT}/ma/heute?dev=ma&welt=palette&mid=ma-13`,{waitUntil:'domcontentloaded'});await p.waitForSelector('.maapp',{timeout:120000});await p.waitForTimeout(2500);
 await p.evaluate(()=>document.documentElement.style.scrollBehavior='auto');
 try{await p.waitForSelector('.nbell-ruf',{timeout:9000});await p.locator('.nbell-ruf-x').first().click({force:true});await p.waitForTimeout(400)}catch(e){}
 const tabs=await p.evaluate(()=>[...new Set([...document.querySelectorAll('.mx-tabbar button, .mx-side nav button')].filter(e=>e.offsetParent).map(e=>e.textContent.trim()))].filter(Boolean));
 const res=[];
 for(const tab of tabs.filter(x=>!process.env.TABS||new RegExp(process.env.TABS).test(x))){const loc=p.locator(`.mx-tabbar button:has-text("${tab}"), .mx-side nav button:has-text("${tab}")`).filter({visible:true}).first();try{t?await loc.tap({timeout:3000}):await loc.click({timeout:3000})}catch(e){res.push(tab+':ERR');continue}await p.waitForTimeout(900);
  const r=await p.evaluate(async()=>{const sc=[document.scrollingElement,...[...document.querySelectorAll('body *')].filter(e=>{const c=getComputedStyle(e);return /auto|scroll/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+2&&e.clientHeight>100})];for(let k=0;k<3;k++){for(const s of sc)s.scrollTop=s.scrollHeight;await new Promise(r=>setTimeout(r,200))}window.__sc=sc.map(e=>String(e.className||e.tagName).slice(0,14)+':'+e.scrollTop+'/'+(e.scrollHeight-e.clientHeight)).join(',');await new Promise(r=>setTimeout(r,250));
   const H=innerHeight,W=innerWidth;const bar=document.querySelector('.maapp .mx-tabbar');const barTop=bar&&bar.offsetParent?bar.getBoundingClientRect().top:H;
   const fab=[...document.querySelectorAll('.maapp .chat-fab, .maapp [class*=fab]')].find(e=>e.getClientRects().length&&getComputedStyle(e).position==='fixed'||e.getClientRects().length&&getComputedStyle(e).position==='absolute'&&/fab/.test(e.className));
   const cont=document.querySelector('.maapp .macontent');const items=[...cont.querySelectorAll('*')].filter(e=>{if(!e.getClientRects().length||e.closest('.mx-tabbar,.nbell-ruf')||(fab&&fab.contains(e)))return false;const c=getComputedStyle(e);return c.position!=='fixed'&&c.visibility!=='hidden'&&(e.offsetWidth>0)});
   let last=0,lastEl=null;for(const e of items){const q=e.getBoundingClientRect();if(q.height>0&&q.bottom>last&&(e.childElementCount===0||/mx-card|card|mx-sec/.test(e.className))){last=q.bottom;lastEl=e}}
   const gap=Math.round(barTop-last);
   // interactifs couverts par la barre ou le FAB
   const sel='button,a[href],[role=button],input,select,textarea';const cov=[];for(const e of cont.querySelectorAll(sel)){if(!e.getClientRects().length||(fab&&fab.contains(e)))continue;const q=e.getBoundingClientRect();if(q.bottom<0||q.top>H)continue;const cx=q.left+q.width/2,cy=Math.min(q.top+q.height/2,H-1);const c=document.elementFromPoint(cx,cy);if(c&&!e.contains(c)&&c!==e){const o=c.closest('.mx-tabbar')?'barre':(fab&&fab.contains(c))?'FAB':null;if(o)cov.push((e.getAttribute('aria-label')||e.textContent.trim()).slice(0,14)+'←'+o)}}
   let fr='';if(fab){const q=fab.getBoundingClientRect();fr=' fab'+Math.round(q.width)+'x'+Math.round(q.height)+'@'+Math.round(W-q.right)+','+Math.round(barTop-q.bottom)}
   return '['+window.__sc+'] fin '+gap+(lastEl?'('+String(lastEl.className||lastEl.tagName).slice(0,10)+')':'')+fr+(cov.length?' COUVERT:'+cov.join('/'):'')});
  res.push(tab+' '+r)}
 console.log(th,w+'x'+h,res.join(' | '),fe.length?'PAGEERR '+fe[0].slice(0,50):'');await ctx.close()}
await b.close()})();
