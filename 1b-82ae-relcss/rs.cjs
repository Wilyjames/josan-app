const {chromium}=require('playwright');
const SZ=process.env.SZ?JSON.parse(process.env.SZ):[[320,568],[360,640],[375,667],[390,844],[414,896],[430,932],[480,800],[600,960],[667,375],[768,1024],[820,1180],[844,390],[1024,768],[1180,820],[1280,800],[1440,900]];
const THS=process.env.TH?[process.env.TH]:['light','dark'];
(async()=>{const b=await chromium.launch();
for(const th of THS)for(const [w,h] of SZ){const t=w<1024||h<500;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE',timezoneId:'Europe/Berlin'});
 if(th==='dark')await ctx.addInitScript(()=>{const f=()=>{if(document.documentElement.getAttribute('data-theme')!=='dark')document.documentElement.setAttribute('data-theme','dark')};const go=()=>{f();new MutationObserver(f).observe(document.documentElement,{attributes:true})};document.documentElement?go():document.addEventListener('readystatechange',go,{once:true})});
 const p=await ctx.newPage();const fe=[];p.on('pageerror',e=>fe.push(e.message));
 await p.goto('http://localhost:'+(process.env.PORT||5224)+'/ma/heute?dev=ma&welt=palette&mid=ma-13',{waitUntil:'domcontentloaded'});await p.waitForSelector('.maapp',{timeout:120000});await p.waitForTimeout(2500);let toast='pas de toast';try{await p.waitForSelector('.nbell-ruf',{timeout:12000});await p.waitForTimeout(600);toast=await p.evaluate(()=>{const Z=44;return [...document.querySelectorAll('.nbell-ruf, .nbell-ruf-b, .nbell-ruf-x')].map(e=>{const q=e.getBoundingClientRect();const cx=q.left+q.width/2,cy=q.top+q.height/2;const c=document.elementFromPoint(cx,cy);return e.className.split(' ')[0]+' '+Math.round(q.width)+'x'+Math.round(q.height)+(e.contains(c)?'':' COUVERT')+(q.right>innerWidth+1||q.left<-1?' HORS':'')}).join(', ')});const x=p.locator('.nbell-ruf-x').first();t?await x.tap():await x.click();await p.waitForTimeout(700);if(await p.locator('.nbell-ruf').count())toast+=' (NE SE FERME PAS)'}catch(e){}
 await p.evaluate(()=>document.documentElement.style.scrollBehavior='auto');
 const tabs=await p.evaluate(()=>{const s=[...document.querySelectorAll('.mx-tabbar button, .mx-side nav button')].filter(e=>e.offsetParent);return [...new Set(s.map(e=>e.textContent.trim()))].filter(Boolean)});
 const res=[];
 for(const tab of tabs.filter(x=>!process.env.TABS||new RegExp(process.env.TABS).test(x))){
  const loc=p.locator(`.mx-tabbar button:has-text("${tab}"), .mx-side nav button:has-text("${tab}")`).filter({visible:true}).first();
  try{t?await loc.tap({timeout:3000}):await loc.click({timeout:3000})}catch(e){res.push(tab+':ERRTAP');continue}
  await p.waitForTimeout(900);
  const r=await p.evaluate(()=>{const Z=44;const out=[];const sel='button,a[href],[role=button],[role=tab],input:not([type=hidden]),select,textarea,summary';
   const els=[...document.querySelectorAll('.maapp '+sel)].filter(e=>{if(e.disabled)return false;const q=e.getBoundingClientRect();return q.width>0&&q.height>0&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('[aria-hidden=true],[inert]')});
   const inter=x=>x&&x.closest&&x.closest(sel);
   const nom=e=>(e.getAttribute('aria-label')||e.textContent.trim()||e.className||e.tagName).toString().replace(/\s+/g,' ').slice(0,18);
   const W=innerWidth,H=innerHeight;let n=0;
   for(const e of els){e.scrollIntoView({block:'center',inline:'nearest'});const q=e.getBoundingClientRect();const cx=q.left+q.width/2,cy=q.top+q.height/2;
    if(cx<0||cy<0||cx>W||cy>H)continue;n++;
    const c=document.elementFromPoint(cx,cy);if(!(c&&(e===c||e.contains(c)))){const o=inter(c);out.push('CENTRE '+nom(e)+'←'+(o?nom(o):String(c&&c.className).slice(0,14)));continue}
    if(q.width>=Z&&q.height>=Z)continue;
    const hw=Math.max(q.width,Z)/2-1,hh=Math.max(q.height,Z)/2-1;let ko=0,vol=new Set(),tot=0;
    for(const dx of [-1,-.5,0,.5,1])for(const dy of [-1,-.5,0,.5,1]){const x=cx+dx*hw,y=cy+dy*hh;if(x<0||y<0||x>=W||y>=H)continue;tot++;const h=document.elementFromPoint(x,y);if(!(h&&(e===h||e.contains(h)))){ko++;const o=inter(h);if(o&&o!==e&&!o.contains(e))vol.add(nom(o))}}
    if(ko)out.push(nom(e)+' '+Math.round(q.width)+'x'+Math.round(q.height)+' zone '+(tot-ko)+'/'+tot+(vol.size?' chevauche:'+[...vol].join('/'):''))}
   return {n,out}});
  const ov=await p.evaluate(()=>{const W=innerWidth;const o=[];const de=document.documentElement;if(de.scrollWidth>W+1)o.push('PAGE sw'+de.scrollWidth);for(const e of document.querySelectorAll('.maapp *')){if(!e.getClientRects().length||e.closest('.nbell-ruf'))continue;const q=e.getBoundingClientRect();let cl=false;for(let y=e.parentElement;y&&y!==document.body;y=y.parentElement){const ox=getComputedStyle(y).overflowX;if(ox!=='visible'){const r=y.getBoundingClientRect();if(q.right>r.right+1||q.left<r.left-1)cl=true;break}}if(q.width&&(q.right>W+1||q.left<-1)&&!cl)o.push('HORS '+String(e.className).slice(0,16)+' '+Math.round(q.left)+'-'+Math.round(q.right));const cs=getComputedStyle(e);if(!e.childElementCount&&e.textContent.trim()&&e.scrollWidth>e.clientWidth+1&&cs.overflow!=='visible'&&cs.textOverflow!=='ellipsis')o.push('ROGNÉ '+e.textContent.trim().slice(0,14))}const td=document.querySelector('.maapp .mx-tdk');const tp=document.querySelector('.maapp .mx-top[data-tab=chat]');return [...new Set(o)].slice(0,8).join('; ')+(td&&td.firstElementChild?' tdk1:'+Math.round(td.firstElementChild.getBoundingClientRect().width)+' tdkcols:'+getComputedStyle(td).gridTemplateColumns:'')+(tp?' top:'+Math.round(tp.getBoundingClientRect().width):'')});res.push(tab+'('+r.n+')'+(ov?' ['+ov+']':'')+(r.out.length?': '+r.out.join('; '):' ok'));
 }
 const side=await p.evaluate(()=>[...document.querySelectorAll('.mx-side nav button')].filter(e=>e.offsetParent).map(e=>Math.round(e.getBoundingClientRect().height)).join(','));
 const dt=await p.evaluate(()=>document.documentElement.getAttribute('data-theme')+'/'+getComputedStyle(document.querySelector('.maapp')).backgroundColor);console.log(th,dt,w+'x'+h,'toast['+toast+'] '+(side?'side['+side+'] ':'')+res.join(' | '),fe.length?'PAGEERR '+fe[0].slice(0,60):'');await ctx.close()}
await b.close()})();
