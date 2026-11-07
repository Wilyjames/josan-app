const { chromium } = require('playwright');
const W=[320,360,375,390,412,430,480,600,768,820,1024,1280,1440,1920];
(async()=>{ const b=await chromium.launch(); const out=[]; let rot=0;
 for (const w of W) for (const th of ['light','dark']) {
  const ctx=await b.newContext({viewport:{width:w,height:w<700?844:900},colorScheme:th,hasTouch:w<1024}); const p=await ctx.newPage();
  try{
  await p.goto('http://localhost:5311/?demo=ma&mid=dorian-hellmann',{waitUntil:'networkidle',timeout:90000}); await p.waitForTimeout(2000);
  const tap=async(sel)=>{ const l=p.locator(sel).first(); await l.scrollIntoViewIfNeeded(); if(w<1024) await l.tap({timeout:8000}); else await l.click({timeout:8000}); await p.waitForTimeout(900); };
  await tap('.tabbar button[data-anker="ma-tab-chat"]');
  const mess=(scope)=>p.evaluate((scope)=>{ const d=document.documentElement; const R={quer:d.scrollWidth>innerWidth+1, klein:[], gedeckt:[], aussen:[]};
    const root=document.querySelector(scope)||document; 
    for(const e of root.querySelectorAll('button, a[href], input[type=checkbox]')){ if(!e.offsetParent) continue; const r=e.getBoundingClientRect(); if(r.width<1) continue;
      const n=(e.getAttribute('data-anker')||e.className||e.tagName)+':'+e.textContent.trim().slice(0,18);
      if(r.right>innerWidth+1||r.left<-1) R.aussen.push(n);
      if(e.tagName!=='INPUT' && r.height<44 && root!==document) R.klein.push(n+'='+Math.round(r.height));
      const cx=Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)), cy=r.top+r.height/2; if(cy>0&&cy<innerHeight){ const h=document.elementFromPoint(cx,cy); if(h&&!e.contains(h)&&!h.contains(e)) R.gedeckt.push(n+'<'+(h.className||h.tagName).toString().slice(0,20)); } }
    const bar=document.querySelector('.tabbar'); R.bar=!!bar && bar.getBoundingClientRect().bottom<=innerHeight+1 && bar.getBoundingClientRect().height>0;
    return R; }, scope);
  const team=await mess('.mtk'); 
  await tap('[data-anker="team.ma.brett"]'); const brett=await mess('.brk-fenster'); await p.locator('.brk-fenster .m-x').first().click(); await p.waitForTimeout(400);
  await tap('[data-anker="team.ma.sakra-kanal"]'); const sakra=await mess('.mtk-fenster'); await p.locator('.mtk-fenster .m-x').first().click(); await p.waitForTimeout(400);
  await tap('[data-anker="team.gruppe"]'); const gr=await mess('.modal'); 
  const r={w,th,team,brett,sakra,gr}; const bad= [team,brett,sakra,gr].some(x=>x.quer||x.aussen.length) || brett.klein.length||sakra.klein.length || !team.bar;
  if(bad) rot++; out.push(r);
  } catch(e){ out.push({w,th,err:e.message.slice(0,120)}); rot++; }
  await ctx.close(); }
 for (const r of out) console.log(JSON.stringify(r));
 console.log('ROT', rot); await b.close(); process.exit(rot?1:0); })();
