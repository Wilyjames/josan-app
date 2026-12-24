import path from "node:path"; const E=process.env; const { bankStarten } = await import(path.join(E.ARBRE,"scripts/planspiel-abnahme-1222/bank.mjs")); const b=await bankStarten({karte:E.KARTE,dist:E.DIST});
for(const d of E.DROLES.split(",")){const s=await b.sitzung({drole:d,breite:1440,planspiel:false}),p=s.page; await s.geh("/lage"); await p.waitForTimeout(2500); await s.ruhig(20000,1500);
 await p.waitForTimeout(3000); await p.evaluate(()=>{document.querySelectorAll('[data-anker="start.alle"]').forEach(e=>{e.open=true;});}); await p.waitForTimeout(1200);
 console.log("##",d,await p.evaluate(()=>[...document.querySelectorAll('[data-anker="lage.kompass"] :is(.zp-liste,.kp-liste)>*')].map(e=>(e.textContent||"").replace(/\s+/g," ").slice(0,95)).join("\n")));await p.context().close();}
await b.zu(); process.exit(0);
