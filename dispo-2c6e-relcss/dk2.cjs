const {chromium}=require('playwright');
const SZ=[[390,844],[667,375],[1440,900]];
(async()=>{const b=await chromium.launch();
for(const th of ['light'])for(const [w,h] of SZ){const t=w<1024||h<500;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE',timezoneId:'Europe/Berlin'});
 if(th==='dark')await ctx.addInitScript(()=>{const f=()=>{if(document.documentElement.getAttribute('data-theme')!=='dark')document.documentElement.setAttribute('data-theme','dark')};const go=()=>{f();new MutationObserver(f).observe(document.documentElement,{attributes:true})};document.documentElement?go():document.addEventListener('readystatechange',go,{once:true})});
 const p=await ctx.newPage();const fe=[];p.on('pageerror',e=>fe.push(e.message));let log='';
 try{await p.goto('http://localhost:5220/plan?dev=dispo',{waitUntil:'domcontentloaded'});await p.waitForTimeout(5000);await p.getByText('Administrator',{exact:true}).first().click();await p.waitForTimeout(4000);
 await p.evaluate(()=>{history.pushState({},'','/plan'+location.search);dispatchEvent(new PopStateEvent('popstate',{state:{}}));document.documentElement.style.scrollBehavior='auto'});await p.waitForTimeout(3000);for(const x of await p.locator('.nbell-ruf-x').all())await x.click().catch(()=>0);
 const z=p.locator('.wm .wm-zl').nth(2);await z.scrollIntoViewIfNeeded();t?await z.tap():await z.click();await p.waitForTimeout(1500);
 log=await p.evaluate(async()=>{const k=document.getElementById('k2-detail');if(!k)return 'PAS DE KASTEN';const W=innerWidth,H=innerHeight;const q=k.getBoundingClientRect();const cs=getComputedStyle(k);
  const J=[...document.querySelectorAll('[class*=jd-knopf],[class*=josan-fab],.jd-fab,[data-anker*=josan]')].find(e=>e.getClientRects().length&&/fixed|absolute/.test(getComputedStyle(e).position));
  const btns=[...k.querySelectorAll('button,a[href],input,select,textarea,[role=button]')].filter(e=>e.getClientRects().length&&!e.disabled);let cov=[],small=[],jcov=[];
  for(const e of btns){e.scrollIntoView({block:'nearest'});await new Promise(r=>setTimeout(r,10));const r=e.getBoundingClientRect();if(r.bottom<0||r.top>H)continue;const c=document.elementFromPoint(r.left+r.width/2,Math.min(r.top+r.height/2,H-1));if(!(c&&(e===c||e.contains(c)))){if(J&&J.contains(c))jcov.push((e.textContent.trim()||e.getAttribute('aria-label')||'?').slice(0,10));else cov.push((e.textContent.trim()||e.getAttribute('aria-label')||'?').slice(0,10)+'←'+String(c&&c.className).slice(0,12))}}
  const jq=J&&J.getBoundingClientRect();
  let jh='';if(J){const c=document.elementFromPoint(jq.left+jq.width/2,jq.top+jq.height/2);jh=J.contains(c)?' J-visible':' J-SOUS:'+String(c&&c.className).slice(0,14)+' '+String(J.className).slice(0,16)+' '+Math.round(jq.width)+'x'+Math.round(jq.height)}
  return jh+' kasten '+Math.round(q.left)+','+Math.round(q.top)+' '+Math.round(q.width)+'x'+Math.round(q.height)+' pos:'+cs.position+(q.bottom>H+1||q.top<-1?' HORS-Y':'')+(q.right>W+1||q.left<-1?' HORS-X':'')+' boutons '+btns.length+(J?' J@'+Math.round(jq.left)+','+Math.round(jq.top):' pas de J')+(jcov.length?' COUVERTS-PAR-J:'+jcov.length+'('+jcov.slice(0,4).join('|')+')':'')+(cov.length?' COUVERTS:'+cov.slice(0,4).join('|'):'')});
 if([390,667].includes(w))await p.screenshot({path:`${process.env.S}/dk2-${th}-${w}.png`});
 }catch(e){log='ERR '+e.message.split('\n')[0].slice(0,90)}
 console.log(th,w+'x'+h,log,fe.length?'PAGEERR '+fe[0].slice(0,50):'');await ctx.close()}
await b.close()})();
