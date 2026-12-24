// S5-LAGE · 24.12.2026 — sur /koord, le bouton J et le Radar disent-ils le même nombre, chaque seconde, et que part-il au serveur ? Base inventée, app montée. KARTE=… BANK_TMP=… DIST=… AN=… node scripts/smart-lage-1223/koord-gleich.mjs
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const E=process.env,b=await bankStarten({karte:E.KARTE,dist:E.DIST,an:(E.AN||"").split(",").filter(Boolean)});
for(const d of ["chefin","teamleiter"]){const s=await b.sitzung({drole:d,breite:1440,hoehe:900,planspiel:false}),p=s.page;
 const m=[];p.on("request",r=>{if(/zwilling_fakten_melden/.test(r.url())){try{const j=JSON.parse(r.postData());m.push([j.p_herkunft.includes("ln_fehlt"),j.p_fakten.filter(f=>f.regel==="ln_fehlt").length,j.p_fakten.length].join("/"));}catch{}}});
 await s.geh("/lage");await p.waitForTimeout(3000);await s.ruhig(60000,4000);await p.waitForTimeout(8000);
 await p.evaluate(()=>{history.pushState({},"","/koord");dispatchEvent(new PopStateEvent("popstate"));});
 let alt="";for(let t=0;t<75;t++){const x=await p.evaluate(()=>{const j=document.querySelector('[data-anker="josan-tiroir.tor"] button');const r=[...document.querySelectorAll(".sec-t")].find(e=>/RADAR/.test(e.textContent));return (j?(j.title||j.getAttribute("aria-label"))+" ["+j.textContent.trim()+"]":"-")+" || "+(r?r.textContent:"-");});if(x!==alt){console.log(d,t,x,"| melden",m.join(" "));alt=x;}await p.waitForTimeout(1000);}
 console.log(d,"melden",m.join(" "));await p.context().close();}
await b.zu();process.exit(0);
