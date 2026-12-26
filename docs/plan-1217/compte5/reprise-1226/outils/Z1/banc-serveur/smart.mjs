// Start → Smart sans passer par la Lage ; puis Lage (Gesamtschleife), Cockpit, Anträge : les nombres
import fs from "node:fs"; const S=process.env.S,W=process.env.W; const {bankStarten}=await import(W+"/scripts/planspiel-abnahme-1222/bank.mjs");
const b=await bankStarten({karte:S+"/"+process.env.TSV+".tsv",dist:process.env.DIST,bauen:false});
const s=await b.sitzung({drole:process.env.D||"chefin",breite:+(process.env.BR||1440),planspiel:false});const p=s.page;
const text=async()=>p.evaluate(()=>document.body.innerText);
await p.waitForTimeout(12000);await p.screenshot({path:S+"/pg/sm-start.png"});
const t0=await text();console.log("START",(t0.match(/.*(Antr[aä]g).*/gi)||[]).slice(0,8));
const kn=p.locator('[data-anker="assistent.reiter-smart"]').first();console.log("Smart-Knopf",await kn.count());await kn.click();
for(const s1 of [4,15,25,40]){await p.waitForTimeout(s1*1000-(s1>4?0:0));const t=await text();console.log("SMART nach",s1,"Nicht gelesen:",(t.match(/Nicht gelesen.*/g)||[]).slice(0,3),"|",(t.match(/.*(mehr besetzt|bleiben offen|Ersatzpl[aä]n|jede Stunde besetzt).*/g)||[]).slice(0,4));}
await p.screenshot({path:S+"/pg/sm-smart.png"});
for(const o of ["lage","cockpit","antr"]){try{await s.geh(o)}catch(e){console.log(o,"geh",e.message.slice(0,100))}await p.waitForTimeout(o==="lage"?25000:9000);const t=await text();console.log("##",o,(t.match(/.*Gesamtschleife[\s\S]{0,160}/g)||[]).slice(0,1),(t.match(/.*Antr[aä]g.*/g)||[]).slice(0,10))}
console.log("4xx",[...new Set(s.http4)].slice(0,4));process.exit(0);
