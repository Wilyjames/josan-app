const { chromium } = require('playwright');
const G=[[320,568],[360,740],[375,812],[390,844],[414,896],[430,932],[568,320],[844,390],[600,960],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]];
const PORT=process.argv[3]||5331;
(async()=>{ const b=await chromium.launch(); let rot=0; const pages={};
 const seite=async(touch)=>{ if(pages[touch]) return pages[touch]; const ctx=await b.newContext({viewport:{width:1280,height:900},hasTouch:touch}); const p=await ctx.newPage();
  await p.goto(`http://localhost:${PORT}/?dev=dispo`,{waitUntil:'domcontentloaded',timeout:120000}); await p.waitForSelector('.pw-tile, .side-grp-items',{timeout:120000}); if(await p.$('.pw-tile')) await p.$eval('.pw-tile',e=>e.click());
  await p.waitForSelector('[data-view="showroom"]',{state:'attached',timeout:60000}); await p.$eval('[data-view="showroom"]',e=>e.click()); await p.waitForSelector('[data-anker="zentrale.kommunikation.team.showroom"]',{timeout:30000}); await p.$eval('[data-anker="zentrale.kommunikation.team.showroom"]',e=>e.click()); await p.waitForSelector('[data-anker="team.rail"]',{timeout:30000}); pages[touch]=p; return p; };
 for (const [vw,vh] of G) for (const th of ['light','dark']) { const touch=vw<1024; const f=[]; let p;
  try{ p=await seite(touch); await p.setViewportSize({width:vw,height:vh}); await p.emulateMedia({colorScheme:th}); await p.waitForTimeout(600);
   if(!(await p.$('[data-anker="team.rail"]'))) { await p.$eval('[data-anker="zentrale.kommunikation.team.showroom"]',e=>e.click()); await p.waitForSelector('[data-anker="team.rail"]',{timeout:15000}); }
   const ab=await p.$('[data-anker="team.anforderung.neu"] button:not([type=submit])'); if(ab) await ab.evaluate(e=>e.click());
   const ch=await p.$('[data-anker="team.rail.chats"]'); if(ch) await ch.evaluate(e=>e.click()); await p.waitForTimeout(300);
  const tapSel=async(sel,lbl)=>{ const l=p.locator(sel).first(); if(!(await l.count())) {f.push(lbl+' absent'); return false;} await l.scrollIntoViewIfNeeded(); await p.waitForTimeout(500); const r=await l.boundingBox(); const x=r.x+r.width/2,y=r.y+r.height/2;
    const hit=await p.evaluate(([s,x,y])=>{const e=document.querySelector(s); const h=document.elementFromPoint(x,y); return (!!h&&(h===e||e.contains(h)))||('DECKT:'+(h?(h.className||h.tagName).toString().slice(0,30):'null'));},[sel,x,y]);
    if(hit!==true){f.push(lbl+' recouvert '+hit); return false;} if(r.height<43.5) f.push(lbl+' h='+Math.round(r.height)); if(touch) await p.touchscreen.tap(x,y); else await p.mouse.click(x,y); await p.waitForTimeout(800); return true; };
  const mess=(name,scope)=>p.evaluate(([name,scope,vw])=>{ const out=[]; const de=document.documentElement; if(de.scrollWidth>vw+1) out.push(name+': quer '+(de.scrollWidth-vw)); const root=document.querySelector(scope); if(!root){out.push(name+': '+scope+' absent'); return out;}
    const imScroll=e=>{for(let x=e.parentElement;x&&x!==document.body;x=x.parentElement){const o=getComputedStyle(x).overflowX; if((o==='auto'||o==='scroll')&&x.scrollWidth>x.clientWidth) return true;} return false;};
    for(const e of root.querySelectorAll('button,input,select,textarea,summary')){ const r=e.getBoundingClientRect(); if(r.width<1||r.height<1) continue; const n=(e.getAttribute('data-anker')||e.className||e.tagName).toString().slice(0,40);
      if(!imScroll(e)&&(r.right>vw+1||r.left<-1)) out.push(name+': hors écran '+n); if(e.type!=='checkbox'&&r.height<43.5) out.push(name+': '+n+' h='+Math.round(r.height));
      if(e.tagName==='BUTTON'){ const rg=document.createRange(); rg.selectNodeContents(e); const words=e.textContent.trim().split(/\s+/).length; const lines=new Set([...rg.getClientRects()].map(x=>Math.round(x.top))).size; if(words===1&&lines>1) out.push(name+': mot coupé '+e.textContent.trim()); } }
    return out; },[name,scope,vw]);
  f.push(...await mess('rail','[data-anker="team.rail"]'));
  if(await tapSel('[data-anker="team.rail.anforderungen"]','rail Anforderungen')){ if(!(await p.$('[data-anker="team.rail.anforderungen"][aria-pressed="true"]'))) f.push('rail sans effet'); await p.waitForSelector('[data-anker="team.anforderungen"]',{timeout:10000}).catch(()=>{}); f.push(...await mess('anf','[data-anker="team.anforderungen"]'));
    if(await tapSel('[data-anker="team.anforderung.neu.auf"]','Neue Anforderung')){ f.push(...await mess('form','[data-anker="team.anforderung.neu"]')); if(vw===360&&th==='light') await p.screenshot({path:process.argv[2]+'/k2-form-360.png',fullPage:false}); }
    if(vw===1440&&th==='dark') await p.screenshot({path:process.argv[2]+'/k2-anf-1440.png'}); }
  } catch(e){ f.push('ERR '+e.message.split('\n')[0].slice(0,100)); }
  if(f.length) rot++; console.log(`${vw}x${vh} ${th} ${f.length?'✗ '+[...new Set(f)].join(' · '):'✓'}`); } console.log('ROT',rot); await b.close(); process.exit(rot?1:0); })();
