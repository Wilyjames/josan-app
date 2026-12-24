const S='/tmp/claude-0/s/359350721108/scratchpad', W=process.env.W
const { bankStarten } = await import(process.cwd()+'/scripts/planspiel-abnahme-1222/bank.mjs')
const bank=await bankStarten(W==='alt'?{karte:S+'/ka.tsv',dist:S+'/alt/dist'}:{karte:S+'/kn.tsv'})
for(const b of (process.env.B||'1440,390').split(',').map(Number)) for(const d of (process.env.D||'chefin').split(',')){ const s=await bank.sitzung({drole:d,breite:b,hoehe:b>500?900:780,planspiel:false}),p=s.page; try{
 await s.geh('/plan'); await s.ruhig(); await s.geh(process.env.WEG||'/gfcockpit'); await s.ruhig(25000,1500); await p.waitForTimeout(9000)
 const r=await p.evaluate(()=>{const y=e=>e?Math.round(e.getBoundingClientRect().top+scrollY):null,h=e=>e?Math.round(e.getBoundingClientRect().height):null; const k=document.querySelector('[data-anker="kompass"]'); if(!k) return {url:location.href,t:(document.querySelector('main')||document.body).innerText.slice(0,200)}
  const z=[...k.querySelectorAll('[data-anker="kompass-gruppe"],[data-anker="kompass-aufgabe"],[data-anker="kompass-sorte"]')].filter(e=>e.getBoundingClientRect().height>0)
  return {kopf:k.innerText.slice(0,160).replace(/\n/g,' / '),kompass:[y(k),h(k)],gesamtlage:y(document.querySelector('[data-anker="gf.gesamtlage"]')),digest:y(document.querySelector('[data-anker*="digest"]')),n:z.length,zeilen:z.map(e=>[e.dataset.anker.slice(8),e.dataset.regel,h(e),e.innerText.replace(/\n/g,' / ').slice(0,150)])}})
 console.log('KOM',W,d,b,JSON.stringify({...r,zeilen:undefined})); for(const z of (r.zeilen||[])) console.log('  ',JSON.stringify(z))
 await s.bild(`${S}/kom-${W}-${d}-${b}.png`,{fullPage:true}); }catch(e){console.log('FEHLER',d,b,String(e).slice(0,200))} await s.zu() }
await bank.zu(); process.exit(0)
