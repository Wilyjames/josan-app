// JOSAN AU TÉLÉPHONE · 24.12 : MA-1. node jo.mjs <dist> <karte> <aus.json> <teamleiter|sakra|schicht…> <phrases.txt> ; BANK_TMP
import fs from "node:fs"; import path from "node:path"; process.chdir(process.env.BAUM);
const [dist,karte,aus,wer,datei]=process.argv.slice(2);
const {PERSONEN,maWelt}=await import(process.env.BAUM+"/scripts/ma-recette-1223/personen.mjs"),{bankStarten}=await import(process.env.BAUM+"/scripts/planspiel-abnahme-1222/bank.mjs");
const bank=await bankStarten({dist,karte,bauen:false,welt:maWelt}); const P=PERSONEN[wer]; const raus=[];
const F=fs.readFileSync(datei,"utf8").split("\n").map(x=>x.trim()).filter(Boolean);
const auf=async()=>{const s=await bank.sitzung({...(P?{person:P.id}:{drole:wer}),breite:390,hoehe:780,planspiel:false,ruhig:300}); const p=s.page;p.setDefaultTimeout(9000);
 if(P){await s.geh("/ma/heute");await p.waitForTimeout(4000);await p.locator('[data-anker="heute.josan"]').first().click()}else{await s.geh("/assistent")} await s.ruhig(15000,900);return s};
let s=await auf();
const lies=()=>s.page.evaluate(()=>{const f=[...document.querySelectorAll('.ja-frage')],l=f.at(-1);if(!l){const a=[...document.querySelectorAll('.ja-antwort,[data-anker="assistent.befehl"]')].filter(e=>e.checkVisibility()),e=a.at(-1);return{n:a.length,t:e?e.innerText.replace(/\s*\n+\s*/g,' | ').slice(0,1500):''}};const o=l.closest('.ja-faden');const d=[...o.querySelectorAll('*')].filter(e=>(l.compareDocumentPosition(e)&4)&&!l.contains(e)&&e.checkVisibility());const top=d.filter(e=>!d.includes(e.parentElement));return{n:f.length,t:top.map(e=>e.innerText).join(" | ").replace(/\s*\n+\s*/g," | ").replace(/War das hilfreich.*/,"").slice(0,1500)}});
const feld=()=>s.page.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first();
for(const [i,z] of F.entries()){ const [q,b]=z.split("=>").map(x=>x.trim()); try{ await feld().fill(q); await feld().press("Enter"); await s.page.waitForTimeout(3500);
 const pos=await s.page.evaluate(()=>{const e=[...document.querySelectorAll('.ja-antwort,[data-anker="assistent.befehl"]')].filter(e=>e.checkVisibility()).at(-1);if(!e)return null;const r=e.getBoundingClientRect();const h=document.querySelector('.maapp header, .mx-top');return [Math.round(r.top),Math.round(r.bottom),h?Math.round(h.getBoundingClientRect().bottom):null,innerHeight]});
 await s.page.screenshot({path:aus+"-"+(i+1)+"b.png"}); let nach=""; if(b){await s.page.getByRole("button",{name:b,exact:true}).last().click();await s.page.waitForTimeout(3500);nach=new URL(s.page.url()).pathname+" :: "+await s.page.evaluate(()=>([...document.querySelectorAll("[role=dialog]")].filter(e=>e.checkVisibility()).pop()||document.querySelector(".macontent")||document.body).innerText.replace(/\n+/g," | ").slice(0,260));await s.page.screenshot({path:aus+"-"+(i+1)+"b.png"});}
 console.log(i+1,q,"| haut/bas/entête/écran",JSON.stringify(pos),b?"\n   "+b+" => "+nach:""); if(b){await s.zu().catch(()=>{});s=await auf()} }catch(e){console.log(i+1,q,"FEHL",e.message.slice(0,200));await s.zu().catch(()=>{});s=await auf()} }
console.log("ENDE");process.exit(0);
