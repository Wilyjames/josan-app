const { chromium } = require('playwright');
const G=[[320,568],[360,740],[375,812],[390,844],[414,896],[430,932],[568,320],[844,390],[600,960],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]];
const B='http://localhost:5321';
(async()=>{ const b=await chromium.launch(); let rot=0; const lignes=[];
 for (const [vw,vh] of G) for (const th of ['light','dark']) {
  const touch=vw<1024; const ctx=await b.newContext({viewport:{width:vw,height:vh},colorScheme:th,hasTouch:touch}); const p=await ctx.newPage(); const fehl=[];
  try {
   await p.goto(B+'/?dev=dispo',{waitUntil:'domcontentloaded',timeout:120000}); await p.waitForSelector('.pw-tile, .side-grp-items',{timeout:120000}); if(await p.$('.pw-tile')) await p.$eval('.pw-tile',e=>e.click());
   await p.waitForSelector('[data-view="showroom"]',{state:'attached',timeout:60000}); await p.$eval('[data-view="showroom"]',e=>e.click()); await p.waitForSelector('[data-anker="zentrale.kommunikation"]',{timeout:30000});
   const tap=async(anker)=>{ const l=p.locator(`[data-anker="${anker}"]`).first(); if(!(await l.count())) return 'absent'; await l.scrollIntoViewIfNeeded(); const r=await l.boundingBox(); const x=r.x+r.width/2,y=r.y+r.height/2;
     const hit=await p.evaluate(([a,x,y])=>{const e=document.querySelector(`[data-anker="${a}"]`); const h=document.elementFromPoint(x,y); return !!h&&(h===e||e.contains(h));},[anker,x,y]);
     if(!hit) return 'recouvert'; if(r.height<43.5 && anker.includes('.team.')) { fehl.push(anker+' h='+Math.round(r.height)); }
     if(touch) await p.touchscreen.tap(x,y); else await p.mouse.click(x,y); await p.waitForTimeout(900); return 'ok'; };
   const mess=(name)=>p.evaluate(([name,vw,vh])=>{ const de=document.documentElement; const f=[]; if(de.scrollWidth>vw+1) f.push(name+': quer '+(de.scrollWidth-vw));
     const band=document.querySelector('[data-anker="zentrale.kommunikation"]'); if(!band) {f.push(name+': bande absente'); return f;}
     const karten=[...band.querySelectorAll('.zentrale-glied')].filter(e=>e.getBoundingClientRect().width>0).length; if(karten!==6) f.push(name+': cartes '+karten);
     const imScroll=e=>{for(let x=e.parentElement;x&&x!==document.body;x=x.parentElement){const o=getComputedStyle(x).overflowX; if((o==='auto'||o==='scroll')&&x.scrollWidth>x.clientWidth) return true;} return false;};
     const raus=[...band.querySelectorAll('button')].filter(e=>{const r=e.getBoundingClientRect(); return r.width>0&&!imScroll(e)&&(r.right>vw+1||r.left<-1);}); if(raus.length) f.push(name+': hors écran '+raus.length);
     const coupe=[...band.querySelectorAll('button')].filter(e=>e.getBoundingClientRect().width>0&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent.trim().slice(0,14)); if(coupe.length) f.push(name+': coupé '+coupe.join(','));
     const bar=document.querySelector('.mobbar'); if(vw<568){ if(!bar) f.push(name+': pas de barre du bas'); else { const r=bar.getBoundingClientRect(); if(!(r.height>0&&r.bottom<=vh+1)) f.push(name+': barre hors vue'); } }
     const nav=document.querySelector('[data-anker="zentrale.kommunikation.team"]'); if(nav){ for(const e of nav.querySelectorAll('button')){ const rg=document.createRange(); rg.selectNodeContents(e); const l=new Set([...rg.getClientRects()].map(x=>Math.round(x.top))).size; if(l>1) f.push(name+': onglet '+e.textContent.trim()+' '+l+' lignes'); } const br=band.querySelector('.zentrale-glied:last-of-type'); }
     return f; },[name,vw,vh]);
   // Team et ses onglets, par vrai tap
   let r=await tap('zentrale.kommunikation.showroom'); if(r!=='ok') fehl.push('carte Team '+r);
   for (const [v,lab] of [['msgs','Mitteilungen'],['showroom','Chats']]) {
     r=await tap('zentrale.kommunikation.team.'+v); if(r!=='ok') { fehl.push('onglet '+lab+' '+r); continue; }
     const an=await p.$(`[data-anker="zentrale.kommunikation.team.${v}"][aria-current="page"]`); if(!an) fehl.push('onglet '+lab+' sans effet');
     fehl.push(...await mess(lab)); }
   for (const v of ['wa','unbest','durchfuehrung','antr','abwesenheiten']) { r=await tap('zentrale.kommunikation.'+v); if(r!=='ok') { fehl.push('carte '+v+' '+r); continue; }
     const team=await p.$('[data-anker="zentrale.kommunikation.team"]'); if(team) fehl.push(v+': onglets Team présents'); fehl.push(...await mess(v)); }
   if(vw===360&&th==='dark'){ await tap('zentrale.kommunikation.showroom'); await p.screenshot({path:process.argv[2]+'/komm-360-dark.png'}); }
   if(vw===1440&&th==='light'){ await tap('zentrale.kommunikation.showroom'); await p.screenshot({path:process.argv[2]+'/komm-1440-light.png'}); }
  } catch(e){ fehl.push('ERR '+e.message.split('\n')[0].slice(0,100)); }
  if(fehl.length) rot++; lignes.push(`${vw}x${vh} ${th} ${fehl.length?'✗ '+fehl.join(' · '):'✓'}`); await ctx.close(); }
 console.log(lignes.join('\n')); console.log('ROT',rot,'/',G.length*2); await b.close(); process.exit(rot?1:0); })();
