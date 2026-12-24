const S='/tmp/claude-0/s/359350721108/scratchpad'
const { bankStarten } = await import(process.cwd()+'/scripts/planspiel-abnahme-1222/bank.mjs')
const bank=await bankStarten({karte:S+'/kn.tsv'})
for(const b of [1440,390]){ const s=await bank.sitzung({drole:'chefin',breite:b,hoehe:b>500?900:780,planspiel:false}),p=s.page; try{
 await s.geh('/plan'); await s.ruhig(); await s.geh('/gfcockpit'); await s.ruhig(25000,1500); await p.waitForTimeout(8000)
 const K='[data-anker="kompass-gfcockpit"] '; const g=p.locator(K+'[data-anker="kompass-gruppe"]'); const n=await g.count(); let faelle=0, zeigen=0
 for(let i=0;i<n;i++){ const x=g.nth(i); await x.locator('summary').first().click(); await p.waitForTimeout(60); const c=await x.locator('[data-anker="kompass-aufgabe"]').count(); faelle+=c; zeigen+=+(await x.locator('summary b').first().innerText()); }
 console.log('KG',b,'Sorten mit Fällen',n,'Fälle offen',faelle,'angekündigt',zeigen, 'überbreit', await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth))
 const ln=p.locator(K+'[data-anker="kompass-gruppe"][data-regel="ln_fehlt"]'); await ln.scrollIntoViewIfNeeded(); await s.bild(`${S}/kg-${b}.png`)
 const o=ln.locator('[data-anker="kompass-aufgabe-oeffnen"]').first(); await o.click(); await s.ruhig(15000,1200); console.log('KG Fall →',p.url())
 await s.geh('/gfcockpit'); await s.ruhig(25000,1500); await p.waitForTimeout(6000); await p.locator(K+'[data-regel="nachweis_laeuft_ab"] [data-anker="kompass-gruppe-oeffnen"]').first().click(); await s.ruhig(15000,1200); console.log('KG Sorte →',p.url())
 }catch(e){console.log('FEHLER',String(e).slice(0,300))} await s.zu() }
await bank.zu(); process.exit(0)
