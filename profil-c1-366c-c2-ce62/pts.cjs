const {chromium}=require('playwright');
const SZ=[[320,568],[390,844],[667,375],[1440,900]];
(async()=>{const b=await chromium.launch();
for(const th of ['light','dark'])for(const [w,h] of SZ){const t=w<1024||h<500;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE',timezoneId:'Europe/Berlin',colorScheme:th});
 if(th==='dark')await ctx.addInitScript(()=>{const f=()=>{if(document.documentElement.getAttribute('data-theme')!=='dark')document.documentElement.setAttribute('data-theme','dark')};const go=()=>{f();new MutationObserver(f).observe(document.documentElement,{attributes:true})};document.documentElement?go():document.addEventListener('readystatechange',go,{once:true})});
 const p=await ctx.newPage();const out=[];
 const tap=async l=>{await l.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(150);const bb=await l.boundingBox();if(!bb)throw new Error('invisible');t?await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2):await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2)};
 const box=e=>{const q=e.getBoundingClientRect();return Math.round(q.width)+'x'+Math.round(q.height)};
 try{
 // c2 : Krankmeldung
 await p.goto('http://localhost:5241/ma/heute?dev=ma&welt=palette&mid=ma-13');await p.waitForSelector('.maapp');await p.waitForTimeout(2500);
 try{await p.waitForSelector('.nbell-ruf',{timeout:6000});await tap(p.locator('.nbell-ruf-x').first());await p.waitForTimeout(300)}catch(e){}
 await tap(p.locator('.mx-tabbar button:has-text("Team"), .mx-side nav button:has-text("Team")').filter({visible:true}).first());await p.waitForTimeout(900);
 await tap(p.locator('.maapp [data-anker="ma-einreichen"]').filter({visible:true}).first());await p.waitForTimeout(900);
 out.push('häufig '+await p.evaluate(()=>{const g=document.querySelector('.mx-qt');if(!g)return'-';return getComputedStyle(g).gridTemplateColumns.split(' ').length+'col'}));
 await tap(p.locator('[data-anker="ma-einreichen.blatt"] :is(button,[role=button],a):has-text("Krankmeldung")').first());await p.waitForTimeout(900);
 out.push(await p.evaluate(()=>{const r=[];const d=[...document.querySelectorAll('.maapp .mx-c2-dat')];d.forEach((e,i)=>{const inp=e.querySelector('input,button')||e;const lab=e.closest('label')||document.querySelector(`label[for="${inp.id}"]`);const prev=e.previousElementSibling;r.push('dat'+i+' '+(inp.getAttribute('aria-label')||'')+'/'+(lab?lab.textContent.trim().slice(0,20):'')+'/prev:'+(prev?prev.textContent.trim().slice(0,20):'∅')+' '+Math.round(e.getBoundingClientRect().height))});
  const x=[...document.querySelectorAll('.maapp button')].find(b=>/schlie/i.test(b.getAttribute('aria-label')||''));const q=x&&x.getBoundingClientRect();
  r.push('X '+(q?Math.round(q.width)+'x'+Math.round(q.height):'∅'));return r.join(' ; ')}));
 // c1 : Profil
 await p.goto('http://localhost:5240/ma/heute?dev=ma&welt=palette&mid=ma-13');await p.waitForSelector('.maapp');await p.waitForTimeout(2500);
 try{await p.waitForSelector('.nbell-ruf',{timeout:6000});await tap(p.locator('.nbell-ruf-x').first());await p.waitForTimeout(300)}catch(e){}
 await tap(p.locator('.maapp .mx-avb, .maapp .mx-side button.mx-me').filter({visible:true}).first());await p.waitForTimeout(900);
 await tap(p.locator('.maapp .mx-row:has-text("Profil")').filter({visible:true}).first());await p.waitForTimeout(1200);
 out.push(await p.evaluate(()=>{const r=[];const bs=[...document.querySelectorAll('.maapp button')].filter(b=>/^A[-−+]$/.test(b.textContent.trim()));if(bs.length===2){const a=bs[0].getBoundingClientRect(),c=bs[1].getBoundingClientRect();const mid=bs[0].nextElementSibling;r.push('Schrift '+Math.round(a.width)+'x'+Math.round(a.height)+' / '+Math.round(c.width)+'x'+Math.round(c.height)+' écart '+Math.round(c.left-a.right))}else r.push('Schrift n='+bs.length);
  const sec=[...document.querySelectorAll('.maapp section, .maapp .mx-card')].find(s=>/VERFÜGBARKEIT/i.test(s.textContent)&&s.textContent.length<3000);if(sec){const cs=[...sec.querySelectorAll('button')].filter(b=>/\d\d\./.test(b.textContent));const ws=cs.map(b=>b.getBoundingClientRect());const mw=Math.min(...ws.map(q=>q.width)),mh=Math.min(...ws.map(q=>q.height));const rows=new Set(ws.map(q=>Math.round(q.top))).size;const hors=ws.filter(q=>q.right>innerWidth||q.left<0).length;r.push('Verf '+cs.length+' cases min '+Math.round(mw)+'x'+Math.round(mh)+' lignes '+rows+' hors '+hors)}else r.push('Verf ∅');
  r.push('sw '+document.documentElement.scrollWidth);return r.join(' ; ')}));
 if(w===320){const s=p.locator('.maapp :text("VERFÜGBARKEIT")').first();await s.evaluate(e=>e.scrollIntoView({block:'start'}));await p.waitForTimeout(300);await p.screenshot({path:`${process.env.S}/c1-verf-${th}-320.png`})}
 }catch(e){out.push('ERR '+e.message.split('\n')[0].slice(0,90))}
 console.log(th,w+'x'+h,out.join(' ‖ '));await ctx.close()}
await b.close()})();
