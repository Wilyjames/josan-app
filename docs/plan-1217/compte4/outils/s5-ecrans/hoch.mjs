import { bankStarten } from "/tmp/claude-0/s/376444473252/scratchpad/ganz/scripts/planspiel-abnahme-1222/bank-gross-lokal.mjs"; import { grossMachen } from "/tmp/claude-0/s/376444473252/scratchpad/ganz/scripts/zwilling-neu-1223/gross.mjs"; import fs from "node:fs";
const E=process.env,O=E.OUT;fs.mkdirSync(O,{recursive:true});
const b=await bankStarten({karte:E.KARTE,dist:E.DIST,ohne:(E.OHNE||"").split(",").filter(Boolean),weltFertig:async(db)=>{if(E.GROSS!=="0")await grossMachen(db,1);}});
for(const breite of (E.BREITEN||"1440,360").split(",").map(Number)){const s=await b.sitzung({drole:E.DROLE||"chefin",breite,hoehe:breite>1000?900:780,planspiel:false}),p=s.page;
 for(const v of (E.V||"lage").split(",")){try{await s.geh("/"+v);await p.waitForTimeout(3000);await s.ruhig(60000,4000);await p.waitForTimeout(6000);
  const d=await p.evaluate(()=>{const M={};for(const e of document.querySelectorAll('[data-anker]')){const r=e.getBoundingClientRect();if(r.height<150||e.closest('.side'))continue;const k=e.dataset.anker;M[k]=[Math.max(M[k]?.[0]||0,Math.round(r.height)),Math.round(e.scrollHeight),Math.round(r.top+scrollY)];}
   const h1=[...document.querySelectorAll('h1,h2')].map(e=>[e.innerText.slice(0,30),getComputedStyle(e).fontSize]).slice(0,2);return {h:document.documentElement.scrollHeight,h1,M};});
  fs.writeFileSync(`${O}/${v}-${breite}.json`,JSON.stringify(d));console.log(v,breite,d.h,JSON.stringify(d.h1));await p.screenshot({path:`${O}/${v}-${breite}.png`,fullPage:true});}catch(e){console.log("FEHLER",v,breite,String(e).slice(0,300));}}
 await p.context().close();}
await b.zu();process.exit(0);
