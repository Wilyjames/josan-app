import fs from 'node:fs'
const S='/tmp/claude-0/s/359350721108/scratchpad', wann=process.env.W, aus=`${S}/ecr/${wann}`; fs.mkdirSync(aus,{recursive:true})
const { bankStarten } = await import(S+'/pruef/scripts/planspiel-abnahme-1222/bank.mjs')
const bank=await bankStarten(wann==='alt'?{karte:S+'/ka.tsv',dist:S+'/alt/dist'}:{karte:S+'/kn.tsv',an:(process.env.AN||'').split(',').filter(Boolean)})
const INV=()=>{ const sicht=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>1&&r.height>1&&c.visibility!=='hidden'&&c.display!=='none'&&!e.closest('[aria-hidden=true],nav,header.top,.sidebar')&&(!e.checkVisibility||e.checkVisibility())}, T=e=>(e.innerText||e.textContent||'').replace(/\s+/g,' ').trim().slice(0,90), m=document.querySelector('main')||document.body
 const alle=(q)=>[...m.querySelectorAll(q)].filter(sicht).map(e=>[Math.round(e.getBoundingClientRect().top+scrollY),T(e)]).filter(x=>x[1])
 return {hoehe:document.documentElement.scrollHeight, haupt:m.scrollHeight, titel:alle('h1,h2,h3,h4'), reiter:alle('[role=tab],[data-geste^="planspiel-reiter"]'), falten:[...m.querySelectorAll('details')].filter(sicht).map(e=>[Math.round(e.getBoundingClientRect().top+scrollY),(e.open?'AUF ':'ZU ')+T(e.querySelector('summary')||e)]), knoepfe:alle('button,a[href]'), anker:[...m.querySelectorAll('[data-anker]')].filter(sicht).map(e=>e.dataset.anker), tabellen:m.querySelectorAll('table').length, text:(m.innerText||'')} }
for(const d of (process.env.D||'chefin').split(',')) for(const b of (process.env.B||'1440').split(',').map(Number)){
 const s=await bank.sitzung({drole:d,breite:b,hoehe:b>500?900:780,planspiel:false}),p=s.page
 try{ await s.geh('/plan'); await s.ruhig(); await s.geh('/mein_zwilling'); await s.ruhig(20000,1500); await p.waitForTimeout(+(process.env.WT||4000))
  const reiter=async()=>p.evaluate(()=>[...(document.querySelector('main')||document.body).querySelectorAll('[data-geste^="planspiel-reiter"]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>[e.dataset.geste,e.innerText.trim()]))
  const R=await reiter(); const erg={url:p.url(),reiter:R,seiten:{}}
  const nimm=async(n)=>{ erg.seiten[n]=await p.evaluate(INV); await s.bild(`${aus}/${d}-${b}-${n}.png`,{fullPage:true}).catch(()=>{}) }
  await nimm('start')
  if(wann==='neu'){
   for(let i=0;i<4;i++){ const n=await p.evaluate(()=>{ let n=0; for(const d of document.querySelectorAll('main details')) if(!d.open&&d.getBoundingClientRect().width>0){ d.querySelector(':scope>summary')?.click(); n++ } return n }); if(!n) break; await s.ruhig(20000,1200); await p.waitForTimeout(2500) }
   await nimm('offen')
   const knopf=await p.$('[data-geste="planspiel-fassung-bisher"]'); if(knopf){ await knopf.click(); await s.ruhig(20000,1500); await p.waitForTimeout(5000); await nimm('bisher') } else console.log('kein Bisherige-Knopf',d,b)
   await s.geh('/lage'); await s.geh('/mein_zwilling'); await s.ruhig(20000,1500)
   const tab=p.locator('button:visible,[role=tab]:visible,a:visible',{hasText:/^\s*Digitaler Zwilling/}).filter({hasNotText:'Mein'}).last(); if(await tab.count()){ await tab.click({timeout:5000}).catch(e=>console.log('Stadt-Klick',String(e).slice(0,120))); await s.ruhig(30000,1500); await p.waitForTimeout(8000)
    erg.rahmen=p.frames().map(f=>f.url()); await nimm('stadt'); for(const f of p.frames().slice(1)) try{ erg.seiten['stadt_innen']=await f.evaluate(INV) }catch(e){} } else console.log('keine Stadt',d,b) }
  if(wann==='alt') for(const [g] of R){ await p.click(`[data-geste="${g}"]`).catch(()=>{}); await s.ruhig(20000,1200); await p.waitForTimeout(3000); await nimm(g.replace('planspiel-reiter-','')) }
  erg.konsole=s.konsole.slice(0,8); erg.http=s.http4.slice(0,8)
  fs.writeFileSync(`${aus}/${d}-${b}.json`,JSON.stringify(erg,null,1)); console.log(d,b,p.url(),JSON.stringify(R),Object.entries(erg.seiten).map(([k,v])=>`${k}: h${Math.max(v.hoehe,v.haupt)} t${v.titel.length} k${v.knoepfe.length} f${v.falten.length}`).join(' | '),erg.konsole.length,erg.http.length)
 }catch(e){ console.log('FEHLER',d,b,String(e).slice(0,300)); await s.bild(`${aus}/${d}-${b}-fehler.png`).catch(()=>{}) } await s.zu() }
await bank.zu(); process.exit(0)
