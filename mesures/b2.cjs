const { chromium } = require('playwright');
const G=[[320,568],[360,740],[375,812],[390,844],[414,896],[430,932],[568,320],[844,390],[600,960],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]];
const TABS=['heute','plan','stunden','chat','tank','material'];
(async()=>{ const b=await chromium.launch(); const pages={}; let rot=0;
 const seite=async(t)=>{ if(pages[t]) return pages[t]; const p=await (await b.newContext({viewport:{width:1280,height:900},hasTouch:t})).newPage(); await p.goto('http://localhost:5351/?demo=ma&mid=dorian-hellmann',{waitUntil:'networkidle',timeout:120000}); await p.waitForTimeout(2500); pages[t]=p; return p; };
 for (const [vw,vh] of G) for (const th of ['light','dark']) { const f=[]; const touch=vw<1024; try { const p=await seite(touch); await p.setViewportSize({width:vw,height:vh}); await p.emulateMedia({colorScheme:th}); await p.waitForTimeout(600);
  const nav=await p.evaluate((vw)=>{ const tb=document.querySelector('.mx-tabbar'), sd=document.querySelector('.mx-side'), alt=document.querySelector('nav.tabbar'); const vis=e=>e&&e.getBoundingClientRect().width>0&&getComputedStyle(e).display!=='none';
    return {tb:vis(tb), sd:vis(sd), alt:vis(alt), tbPos:tb&&getComputedStyle(tb).position, sdPos:sd&&getComputedStyle(sd).position, tbR:tb&&tb.getBoundingClientRect().toJSON(), sdR:sd&&sd.getBoundingClientRect().toJSON()}; },vw);
  if(nav.alt) f.push('ancienne barre visible');
  if(vw<1024){ if(!nav.tb) f.push('mx-tabbar absente'); if(nav.sd) f.push('mx-side visible <1024'); if(nav.tb&&nav.tbPos!=='fixed') f.push('tabbar non fixe'); if(nav.tb&&(nav.tbR.bottom>vh+1||nav.tbR.top<vh-120)) f.push('tabbar hors bas '+Math.round(nav.tbR.top)+'-'+Math.round(nav.tbR.bottom)); }
  else { if(!nav.sd) f.push('mx-side absente'); if(nav.tb) f.push('mx-tabbar visible ≥1024'); if(nav.sd&&nav.sdPos!=='fixed'&&nav.sdPos!=='sticky') f.push('side non fixée ('+nav.sdPos+')'); }
  for (const t of TABS) { const sel=`[data-anker="ma-tab-${t}"]`; const l=p.locator(sel).filter({visible:true}).first(); if(!(await l.count())) { f.push('onglet '+t+' absent'); continue; }
   const r=await l.boundingBox(); const x=r.x+r.width/2,y=r.y+r.height/2; const hit=await p.evaluate(([s,x,y])=>{ const es=[...document.querySelectorAll(s)]; const h=document.elementFromPoint(x,y); return es.some(e=>e===h||e.contains(h)) || ('DECKT:'+(h?(h.className||h.tagName).toString().slice(0,25):'null')); },[sel,x,y]);
   if(hit!==true){ f.push('onglet '+t+' '+hit); continue; } if(r.height<43.5&&r.width<43.5) f.push('onglet '+t+' '+Math.round(r.width)+'x'+Math.round(r.height));
   if(touch) await p.touchscreen.tap(x,y); else await p.mouse.click(x,y); await p.waitForTimeout(900);
   const st=await p.evaluate(([t,vw,vh])=>{ const o=[]; const de=document.documentElement; if(de.scrollWidth>vw+1) o.push(t+': quer '+(de.scrollWidth-vw)); const mc=document.querySelector('.macontent'); if(!mc||mc.getAttribute('data-ma-tab')!==t) o.push(t+': onglet non ouvert');
     // bas du contenu au-dessus de la barre
     window.scrollTo(0,de.scrollHeight); const tb=document.querySelector('.mx-tabbar'); if(tb&&getComputedStyle(tb).display!=='none'&&mc){ const kids=[...mc.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect(); return r.height>0&&r.width>0&&getComputedStyle(e).position!=='fixed';}); const bas=Math.max(...kids.map(e=>e.getBoundingClientRect().bottom)); const top=tb.getBoundingClientRect().top; if(bas>top+1) o.push(t+': contenu sous la barre '+Math.round(bas-top)+'px'); 
       const fab=[...document.querySelectorAll('.fab,[class*="fab"]')].filter(e=>getComputedStyle(e).position==='fixed'&&e.getBoundingClientRect().height>0); for(const fb of fab){ const a=fb.getBoundingClientRect(); if(a.bottom>top+1) o.push(t+': FAB sur la barre '+(fb.className||'').toString().slice(0,20)); } }
     window.scrollTo(0,0); return o; },[t,vw,vh]); f.push(...st); }
  } catch(e){ f.push('ERR '+e.message.split('\n')[0].slice(0,90)); }
  if(f.length) rot++; console.log(`${vw}x${vh} ${th} ${f.length?'✗ '+[...new Set(f)].join(' · '):'✓'}`); }
 console.log('ROT',rot); await b.close(); })();
