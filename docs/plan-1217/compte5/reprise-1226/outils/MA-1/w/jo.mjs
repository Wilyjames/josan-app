// JOSAN AU TÉLÉPHONE · 24.12 : MA-1. node jo.mjs <dist> <karte> <aus.json> <teamleiter|sakra|schicht…> <phrases.txt> ; BANK_TMP
import fs from "node:fs"; import path from "node:path"; process.chdir(process.env.BAUM);
const [dist,karte,aus,wer,datei]=process.argv.slice(2);
const {PERSONEN,maWelt}=await import(process.env.BAUM+"/scripts/ma-recette-1223/personen.mjs"),{bankStarten}=await import(process.env.BAUM+"/scripts/planspiel-abnahme-1222/bank.mjs");
const bank=await bankStarten({dist,karte,bauen:false,welt:maWelt}); const P=PERSONEN[wer]; const raus=[];
const F=fs.readFileSync(datei,"utf8").split("\n").map(x=>x.trim()).filter(Boolean);
const auf=async()=>{const s=await bank.sitzung({...(P?{person:P.id}:{drole:wer}),breite:Number(process.env.BREIT||360),hoehe:780,planspiel:false,ruhig:300}); const p=s.page;p.setDefaultTimeout(9000);
 if(P){await s.geh("/ma/heute");await p.waitForTimeout(4000);for(let i=0;i<8;i++){const c=p.locator(".fl-bg button").filter({hasText:/Später|Überspringen|Fertig|Weiter|Los/}).first();if(await c.count())await c.click({timeout:2000}).catch(()=>{});else break;await p.waitForTimeout(400)}await p.locator('[data-anker="heute.josan"]').first().click()}else{await s.geh("/assistent")} await s.ruhig(15000,900);return s};
let s=await auf();
const lies=()=>s.page.evaluate(()=>{const f=[...document.querySelectorAll('.ja-frage')],l=f.at(-1);if(!l){const a=[...document.querySelectorAll('.ja-antwort,[data-anker="assistent.befehl"]')].filter(e=>e.checkVisibility()),e=a.at(-1);return{n:a.length,t:e?e.innerText.replace(/\s*\n+\s*/g,' | ').slice(0,1500):''}};const o=l.closest('.ja-faden');const d=[...o.querySelectorAll('*')].filter(e=>(l.compareDocumentPosition(e)&4)&&!l.contains(e)&&e.checkVisibility());const top=d.filter(e=>!d.includes(e.parentElement));return{n:f.length,t:top.map(e=>e.innerText).join(" | ").replace(/\s*\n+\s*/g," | ").replace(/War das hilfreich.*/,"").slice(0,1500)}});
const feld=()=>s.page.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first();
for(const [i,q] of F.entries()){ try{
  const v=await lies(),w0=s.schreiben.length; await feld().fill(q); await feld().press("Enter"); const t0=Date.now(); let r;
  do{await s.page.waitForTimeout(200);r=await lies()}while((r.t===v.t&&r.n===v.n||/wird gelesen|Ich schaue|Einen Moment/.test(r.t)||!r.t)&&Date.now()-t0<9000);
  await s.page.waitForTimeout(700); r=await lies();
  const quer=await s.page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  const wo=new URL(s.page.url()).pathname; await s.page.screenshot({path:aus.replace(/\.json$/,`-${i+1}.jpg`),type:"jpeg",quality:60});
  const nr={nr:i+1,q,ms:Date.now()-t0,quer,wo,schreibt:s.schreiben.slice(w0).filter(x=>!/lesen|gedaechtnis|_stand|signal|zaehlen|assistent-ki|smart_konto|waechter|glocke_senden|verlauf_seite|planbar_med|vertretung_rechte|fehler/.test(x.pfad)).map(x=>x.pfad+" "+String(x.body||"").slice(0,70)),t:r.t===v.t&&r.n===v.n?"(NICHTS NEUES) "+r.t:r.t}; raus.push(nr); console.log(nr.nr,"|",q,"\n   =>",nr.t.slice(0,620),quer>0?" QUER "+quer:"",nr.schreibt.length?" SCHREIBT "+nr.schreibt.join(";"):"",wo);
 }catch(e){console.log(i+1,"|",q,"FEHL",e.message.slice(0,160));await s.page.screenshot({path:aus.replace(/\.json$/,`-${i+1}-fehl.jpg`),type:"jpeg",quality:60}).catch(()=>{});raus.push({nr:i+1,q,fehl:e.message.slice(0,200)});await s.zu().catch(()=>{});s=await auf()} fs.writeFileSync(aus,JSON.stringify(raus,null,1))}
console.log("KONSOLE",s.konsole.filter(x=>/GP[12X]/.test(x)).join("\n")); console.log("ENDE");process.exit(0);
