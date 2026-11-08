const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const th of ['light','dark'])for(const [w,h] of [[320,568],[390,844],[768,1024],[1024,768],[1440,900]]){const t=w<1024;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE'});
 if(th==='dark')await ctx.addInitScript(()=>{const f=()=>{if(document.documentElement.getAttribute('data-theme')!=='dark')document.documentElement.setAttribute('data-theme','dark')};const go=()=>{f();new MutationObserver(f).observe(document.documentElement,{attributes:true})};document.documentElement?go():document.addEventListener('readystatechange',go,{once:true})});
 const p=await ctx.newPage();const out=[];
 const tap=async l=>{await l.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(150);const bb=await l.boundingBox();t?await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2):await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2)};
 try{await p.goto('http://localhost:5241/ma/heute?dev=ma&welt=palette&mid=ma-13');await p.waitForSelector('.maapp');await p.waitForTimeout(2500);
 try{await p.waitForSelector('.nbell-ruf',{timeout:6000});await tap(p.locator('.nbell-ruf-x').first());await p.waitForTimeout(300)}catch(e){}
 await tap(p.locator('.mx-tabbar button:has-text("Team"), .mx-side nav button:has-text("Team")').filter({visible:true}).first());await p.waitForTimeout(900);
 await tap(p.locator('.maapp [data-anker="ma-einreichen"]').filter({visible:true}).first());await p.waitForTimeout(900);
 out.push(await p.evaluate(()=>{const g=document.querySelector('.mx-qt');if(!g)return 'mx-qt ∅';const cols=getComputedStyle(g).gridTemplateColumns.split(' ').length;const r=[];for(const e of g.querySelectorAll('*')){if(!e.childElementCount&&e.textContent.trim()){const q=e.getBoundingClientRect();const cs=getComputedStyle(e);const lh=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.2;const lines=Math.round(q.height/lh);if(e.scrollWidth>e.clientWidth+1&&cs.overflow!=='visible')r.push('ROGNÉ «'+e.textContent.trim()+'»');if(/Leistungs/.test(e.textContent))r.push('Leistungs '+Math.round(q.width)+'x'+Math.round(q.height)+' '+lines+'l');}}
  const tiles=[...g.children].map(c=>c.getBoundingClientRect());const mw=Math.min(...tiles.map(q=>q.width)),mh=Math.min(...tiles.map(q=>q.height));const hors=tiles.filter(q=>q.right>innerWidth+1).length;return 'Häufig '+cols+'col tuiles '+tiles.length+' min '+Math.round(mw)+'x'+Math.round(mh)+' hors '+hors+' '+r.join(' ')}));
 if([1024,1440,390].includes(w)){const g=p.locator('.mx-qt').first();const bb=await g.boundingBox();await p.screenshot({path:`${process.env.S}/haeufig-${th}-${w}.png`,clip:{x:Math.max(0,bb.x-8),y:Math.max(0,bb.y-8),width:Math.min(bb.width+16,w),height:bb.height+16}})}
 await tap(p.locator('[data-anker="ma-einreichen.blatt"] :is(button,[role=button],a):has-text("Krankmeldung")').first());await p.waitForTimeout(900);
 out.push(await p.evaluate(()=>{const d=document.querySelector('.maapp .mx-c2-dat');const l=d.previousElementSibling;const q=l.getBoundingClientRect();const h=document.elementFromPoint(q.left+4,q.top+q.height/2);const dq=d.getBoundingClientRect();return 'date0 label «'+l.textContent.trim()+'» visible '+(h&&l.contains(h)?'oui':'NON')+' champ '+Math.round(dq.width)+'x'+Math.round(dq.height)+(dq.right>innerWidth?' HORS':'')}));
 }catch(e){out.push('ERR '+e.message.split('\n')[0].slice(0,90))}
 console.log(th,w+'x'+h,out.join(' ‖ '));await ctx.close()}
await b.close()})();
