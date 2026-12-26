process.env.TZ="Europe/Berlin"; const arg=(n,d)=>{const i=process.argv.indexOf("--"+n);return i<0?d:process.argv[i+1]};
const { bankStarten } = await import("/home/user/zugk/scripts/planspiel-abnahme-1222/bank.mjs"), { stadtFinden } = await import("/home/user/zugk/scripts/planspiel-direkt-abnahme-1223/stadt.mjs"), { weltFaelle } = await import("/home/user/zugk/scripts/planspiel-abnahme-1222/welt-faelle.mjs");
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, welt: weltFaelle({}), an: ["planspiel:fassung_1223","planspiel:fassung_alle_profile_1223","zwilling:loest_alles_1224","zwilling:zeitfilm_1225"] });
const warte=(ms)=>new Promise(r=>setTimeout(r,ms));
for (const breite of [1440,390]) { const s=await bank.sitzung({drole:"chefin",breite,planspiel:false}),p=s.page; await p.setViewportSize({width:breite,height:breite<700?844:900}); await s.geh("/mein_zwilling"); const K=':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible'; await p.waitForSelector(K,{timeout:90000}); await s.ruhig(8000); await p.click(K);
 let f=await stadtFinden(p,240000); for(let i=0;i<120;i++){try{f=await stadtFinden(p,30000);if(await f.evaluate(()=>!REST.wird))break}catch{}await warte(1000)} await warte(5000); f=await stadtFinden(p,30000);
 await p.screenshot({path:arg("aus")+`/film-${breite}-jetzt.png`});
 console.log(breite, JSON.stringify(await f.evaluate(()=>({an:FILM.an,alle:FILM.alle.length,leben:LEBENFILM.an,gr:document.querySelectorAll(".fgr").length,mass:LEBENFILM.mass&&LEBENFILM.mass()}))));
 await f.evaluate(()=>{const j=FILM.jetzt();FILM.setzen(j-(j+60)%1440+430,{tempo:60,lauf:true})}); await warte(6000); await p.screenshot({path:arg("aus")+`/film-${breite}-710.png`});
 await f.evaluate(()=>{const j=FILM.jetzt();FILM.setzen(j-(j+60)%1440+600,{tempo:60,lauf:true})}); await warte(3000); await p.screenshot({path:arg("aus")+`/film-${breite}-10.png`}); await s.context?.close?.(); }
process.exit(0);
