const S='/tmp/claude-0/s/359350721108/scratchpad', W=process.env.W
const { bankStarten } = await import(process.cwd()+'/scripts/planspiel-abnahme-1222/bank.mjs')
const bank=await bankStarten(W==='alt'?{karte:S+'/ka.tsv',dist:S+'/alt/dist'}:{karte:S+'/kn.tsv'})
for(const b of (process.env.B||'360').split(',').map(Number)) for(const d of (process.env.D||'chefin').split(',')){ const s=await bank.sitzung({drole:d,breite:b,hoehe:b>500?900:780,planspiel:false}),p=s.page; try{
 await s.geh('/plan'); await s.ruhig(); await s.geh('/mein_zwilling'); await s.ruhig(20000,1500); await p.waitForTimeout(2500)
 if(W==='alt') await p.click('[data-geste="planspiel-reiter-planspiel"]'); else await p.click('[data-geste="planspiel-fassung-bisher"]'); await s.ruhig(25000,1500); await p.waitForTimeout(8000); await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(500)
 const r=await p.evaluate(()=>{ const m=document.querySelector('main')||document.body, aus=[]; const geh=(e,t)=>{ for(const c of e.children){ const r=c.getBoundingClientRect(), cs=getComputedStyle(c); if(r.width<30||r.height<14||cs.display==='none') continue; const y=Math.round(r.top+scrollY); if(y<1000&&t<=+(TIEF)) aus.push('  '.repeat(t)+`${c.tagName.toLowerCase()}.${String(c.className.baseVal??c.className).slice(0,50)} ${c.dataset.anker||''} y${y} h${Math.round(r.height)} ${cs.position[0]} o${cs.order} «${(c.innerText||'').replace(/\n/g,' ').slice(0,40)}»`); if(t<TIEF&&c.tagName!=='svg') geh(c,t+1) } }; const TIEF=14; geh(m,0); return aus })
 console.log('OBEN',W,d,b); if(process.env.L) console.log(r.join('\n')); await s.bild(`${S}/oben-${W}-${d}-${b}.png`); }catch(e){console.log('FEHLER',String(e).slice(0,300))} await s.zu() }
await bank.zu(); process.exit(0)
