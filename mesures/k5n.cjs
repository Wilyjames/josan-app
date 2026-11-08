const { chromium } = require('playwright');
const G=[[320,568],[360,740],[375,812],[390,844],[414,896],[430,932],[568,320],[844,390],[600,960],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]];
(async()=>{ const b=await chromium.launch(); const pages={}; let rot=0;
 const seite=async(t)=>{ if(pages[t]) return pages[t]; const p=await (await b.newContext({viewport:{width:1280,height:900},hasTouch:t})).newPage(); await p.goto('http://localhost:5341/?demo=ma&mid=dorian-hellmann',{waitUntil:'networkidle',timeout:120000}); await p.waitForTimeout(2000); pages[t]=p; return p; };
 for (const [vw,vh] of G) for (const th of ['light','dark']) { const f=[]; try { const p=await seite(vw<1024); await p.setViewportSize({width:vw,height:vh}); await p.emulateMedia({colorScheme:th}); await p.waitForTimeout(500);
  const av=p.locator('[data-anker="ma-avatar"], .tabbar button[data-anker="ma-tab-profil"]').first(); await av.click(); await p.waitForTimeout(1200);
  const k=p.locator('.tg-nachweise').first(); if(!(await k.count())) { f.push('carte absente'); } else { await k.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
   const m=await p.evaluate(()=>{ const e=document.querySelector('.tg-nachweise'); const r=e.getBoundingClientRect(); const de=document.documentElement; const o=[]; if(de.scrollWidth>innerWidth+1) o.push('quer '+(de.scrollWidth-innerWidth)); if(r.right>innerWidth+1||r.left<-1) o.push('carte hors écran');
    for(const c of e.querySelectorAll('*')){ const q=c.getBoundingClientRect(); if(q.width>0&&(q.right>r.right+1||q.left<r.left-1)) o.push('déborde '+(c.className||c.tagName)); }
    const cx=r.left+r.width/2, cy=Math.min(r.top+20, innerHeight-2); const h=document.elementFromPoint(cx,cy); if(h&&!e.contains(h)) o.push('recouvert par '+(h.className||h.tagName).toString().slice(0,25));
    for(const c of e.querySelectorAll('button,a')){ const q=c.getBoundingClientRect(); if(q.height>0&&q.height<43.5) o.push('cible '+Math.round(q.height)); } return o; }); f.push(...m); }
  } catch(e){ f.push('ERR '+e.message.split('\n')[0].slice(0,90)); }
  if(f.length) rot++; console.log(`${vw}x${vh} ${th} ${f.length?'✗ '+[...new Set(f)].join(' · '):'✓'}`); }
 console.log('ROT',rot); await b.close(); })();
