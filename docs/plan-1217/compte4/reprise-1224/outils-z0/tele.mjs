const S='/tmp/claude-0/s/359350721108/scratchpad'
const { bankStarten } = await import(process.cwd()+'/scripts/planspiel-abnahme-1222/bank.mjs')
const bank=await bankStarten({karte:S+'/kn.tsv'})
for(const [d,b,h] of [['chefin',360,780],['chefin',390,844]]){ const s=await bank.sitzung({drole:d,breite:b,hoehe:h,planspiel:false}),p=s.page; try{
 await s.geh('/plan'); await s.ruhig(); await s.geh('/mein_zwilling'); await s.ruhig(20000,1500); await p.waitForTimeout(2500)
 await p.click('[data-geste="planspiel-fassung-bisher"]'); await s.ruhig(25000,1500); await p.waitForTimeout(8000); await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(400)
 const M=()=>p.evaluate(()=>{const k=q=>{const e=document.querySelector('.ps1215 '+q); if(!e) return null; const r=e.getBoundingClientRect(); return r.height>1?[Math.round(r.top+scrollY),Math.round(r.bottom+scrollY)]:null}; return JSON.stringify({pl:k('.pl'),kopf:k('.pl-kopf'),seit:k('.pl-seit-platz'),modi:k('.vm-modi'),start:k('.pl-start'),fragen:k('.pl-fragen'),zeichen:k('.pl-zeichen>summary'),seite:k('.pl-seite'),scroll:scrollY,attr:document.querySelector('.ps1215 .pl').getAttributeNames().filter(x=>x.startsWith('data')).join()})})
 const B=n=>s.bild(`${S}/tele-${b}-${n}.png`)
 console.log('TELE',b,'start',await M()); await B('1start')
 await p.evaluate(()=>scrollTo(0,280)); await p.waitForTimeout(500); await B('2unten')
 await p.click('.ps1215 .pl-start .pl-zu'); await p.waitForTimeout(700); console.log('TELE zu',await M()); await B('3zu')
 await p.locator('.ps1215 .pl-fragen button').nth(2).click(); await p.waitForTimeout(2500); console.log('TELE Baustellen',await M()); await B('4seite')
 await p.click('.ps1215 .pl-seite .pl-zu').catch(async()=>{ await p.keyboard.press('Escape') }); await p.waitForTimeout(1500); console.log('TELE geschlossen',await M()); await B('5zu')
 await p.locator('.ps1215 .vm-modi button').nth(1).click(); await p.waitForTimeout(2500); console.log('TELE Unternehmen',await M()); await B('6modus')
 }catch(e){console.log('FEHLER',String(e).slice(0,300))} await s.zu() }
await bank.zu(); process.exit(0)
