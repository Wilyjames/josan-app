// dim7.mjs R dist karte out breite theme rolle… : « So denkt Wily mit » ouvert, image + texte + débordements + phrase du haut
import fs from "node:fs";const [,,R,dist,karte,out,b,th,...rollen]=process.argv;process.chdir(R);process.env.TZ="Europe/Berlin";fs.mkdirSync(out,{recursive:true});
const {bankStarten}=await import(R+"/scripts/planspiel-abnahme-1222/bank.mjs"),{weltFaelle}=await import(R+"/scripts/planspiel-abnahme-1222/welt-faelle.mjs");
const bank=await bankStarten({karte,dist,bauen:false,welt:weltFaelle({})});
for(const r of rollen){let s;try{s=await bank.sitzung({drole:r,breite:+b,planspiel:false,dunkel:th==="d"});const p=s.page;p.on("pageerror",e=>console.log("ERREUR",r,String(e).slice(0,200)));await p.setViewportSize({width:+b,height:+b<700?844:900});await s.geh("/lage");await p.waitForSelector('[data-anker="lage.denkt"]',{state:"attached",timeout:25000});await p.waitForTimeout(6500);if(th==="d")await p.evaluate(()=>{document.documentElement.dataset.theme="dark"});
await p.addStyleTag({content:".fristglocke,.toast,.mitteilung-blase{visibility:hidden!important}"});
const J=await p.evaluate(()=>{const l=window.__l;return {profil:l.profil,eintraege:l.eintraege,karten:l.karten,danach:l.danach,zeilen:l.zeilen,bestand:l.bestand,gruppen:l.gruppen,nichtGelesen:l.nichtGelesen}});fs.writeFileSync(out+"/"+r+".json",JSON.stringify(J));}catch(e){console.log("PAS",r,String(e).slice(0,160))}if(s)await s.zu()}
await bank.zu();process.exit(0);
