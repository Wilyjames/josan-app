// S5-LAGE · 24.12.2026 — quand les premières choses de « Bei dir » se lisent-elles sur l'écran de démarrage, et la Lage après ? Mêmes variables que sichtbar.mjs.
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const E=process.env,b=await bankStarten({karte:E.KARTE,dist:E.DIST,an:E.AN.split(",").filter(Boolean)});const s=await b.sitzung({drole:E.DROLE||"chefin",breite:+(E.BREITE||360),hoehe:+(E.HOEHE||780),planspiel:false}),p=s.page;await s.geh("/lage");await p.waitForTimeout(3000);await s.ruhig(60000,4000);
await p.context().route("https://bank.supabase.co/**",async r=>{await new Promise(k=>setTimeout(k,60));await r.fallback();});
await p.addInitScript(()=>{const M=window.__M={};setInterval(()=>{const t=Math.round(performance.now());const a=document.querySelector('[data-anker="start.lage"]');if(a&&!M.start){M.start=t;M.text=a.innerText;}if(!M.da&&document.querySelector('[data-anker="lage.neu"]'))M.da=t;const k=document.querySelector('[data-anker="zwilling.leitstand.kette"]');if(!M.kette&&k&&/\d/.test(k.textContent))M.kette=t;},20);});
const c=await p.context().newCDPSession(p);await c.send("Emulation.setCPUThrottlingRate",{rate:4});const med=(l)=>l.sort((a,b)=>a-b)[l.length>>1];const R=[];
for(let i=0;i<+(E.N||7);i++){await p.goto(b.APP+"/lage",{waitUntil:"commit"});if(E.BILD&&i===0){await p.waitForSelector('[data-anker="start.lage"]',{timeout:8000}).then(()=>p.screenshot({path:E.BILD})).catch(()=>console.log("nie"));}await p.waitForTimeout(8000);R.push(await p.evaluate(()=>window.__M));}
console.log(R.at(-1).text);console.log("start",R.map(r=>r.start).join(" "),"da",R.map(r=>r.da).join(" "));console.log("Median start",med(R.map(r=>r.start||99999)),"da",med(R.map(r=>r.da)),"kette",med(R.map(r=>r.kette)));
await b.zu();process.exit(0);
