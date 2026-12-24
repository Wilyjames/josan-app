const S='/tmp/claude-0/s/359350721108/scratchpad'
const { bankStarten, KONTEN } = await import(process.cwd()+'/scripts/planspiel-abnahme-1222/bank.mjs')
const bank=await bankStarten({karte:S+'/kn.tsv'})
const P=process.env.D?process.env.D.split(','):[...new Set(KONTEN.map(k=>k.drole))]
for(const d of P){ const s=await bank.sitzung({drole:d,breite:1440,planspiel:false}),p=s.page; try{
 await s.geh('/mein_zwilling'); await s.ruhig(20000,1200); await p.waitForTimeout(1500)
 const k=await p.$('[data-geste="planspiel-fassung-bisher"]'); if(!k){ console.log(d,'keine Bisherige Ansicht'); await s.zu(); continue } await k.click(); await p.waitForSelector('[data-anker="planspiel-pupitre"]',{timeout:40000}).catch(()=>{}); await s.ruhig(20000,1500); await p.waitForTimeout(3500)
 const z=await p.evaluate(()=>{ const w=document.querySelector('[data-anker="planspiel-pupitre"]'); if(!w) return null; const n=q=>w.querySelectorAll(q).length; return {einstellen:n('[data-anker="planspiel-pupitre.regeln"]'),stufen:n('.pp-stufen button'),motor:n('[data-anker="planspiel-pupitre.motor"] button'),stopp:n('[data-anker="planspiel-pupitre.stopp"] button:not([disabled])'),alle:n('button'),satz:[...new Set([...w.querySelectorAll('.pp-hinweis')].map(e=>e.innerText))].filter(t=>/nur|Nur|möglich/.test(t))} })
 console.log('PULT',d,JSON.stringify(z))
 if(d==='master'&&process.env.TUN){ s.schreiben.length=0; const antw=[]; p.on('response',async r=>{ if(r.request().method()==='POST'&&/setzen|stufe|netz_/.test(r.url())&&!/lesen/.test(r.url())) antw.push(r.status()+' '+r.url().split('/').pop()+' '+(await r.text().catch(()=>'')).slice(0,120)) })
  const stat=()=>p.evaluate(()=>[...document.querySelectorAll('[data-anker="planspiel-pupitre.regeln"] .pp-stufen button')].map(b=>b.innerText+(b.getAttribute('aria-pressed')==='true'?'*':'')).join(' ')+' || '+[...document.querySelectorAll('.pp-meldung')].map(e=>e.innerText).join(' | '))
  console.log('vorher',await stat()); await p.click('[data-anker="planspiel-pupitre.regeln"] .pp-stufen button:nth-of-type(2)'); await p.waitForTimeout(1200)
  const ja=await p.$('[data-geste="pupitre-maximum-ja"]'); if(ja) await ja.click(); await s.ruhig(15000,1500); await p.waitForTimeout(1500); console.log('nach Bereich',await stat())
  const rk=await p.$('[data-geste="pupitre-rueckgaengig"]'); if(rk){ await rk.click(); await s.ruhig(15000,1500); await p.waitForTimeout(1500); console.log('zurück',await stat()) } else console.log('kein Rückgängig')
  console.log(antw.join('\n')) }
 }catch(e){ console.log('FEHLER',d,String(e).slice(0,200)) } await s.zu() }
await bank.zu(); process.exit(0)
