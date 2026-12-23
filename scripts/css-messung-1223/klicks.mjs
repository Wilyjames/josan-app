// CSS-BUERO, 23.12.2026 : « deux clics au plus ». Pour chaque profil, depuis son écran d'arrivée, à 1440 : chaque entrée du menu,
// puis chaque onglet ; dit les écrans permis qu'on n'atteint pas ainsi (`fehlt`). App montée, monde inventé, rien n'est écrit ailleurs.
//   node scripts/css-messung-1223/klicks.mjs <clés.tsv> [profil,profil…]     (DIST=<dossier construit> pour ne pas reconstruire)
import path from "node:path";
const [karte, wahl] = process.argv.slice(2); if (!karte) { console.error("clés.tsv manque"); process.exit(2); }
const { appBauen, bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"); const R = await import("../../src/lib/roles.js");
const bank = await bankStarten({ karte: path.resolve(process.env.PWD || ".", karte), dist: process.env.DIST || appBauen(), bauen: false });
for(const prof of (wahl ? wahl.split(",") : R.ALLE_PROFILE)){ try{
 const s=await bank.sitzung({drole:prof,breite:1440,planspiel:false,ruhig:150}),p=s.page;p.setDefaultTimeout(3000); await p.waitForTimeout(1500);
 const ort=()=>p.evaluate(()=>location.pathname.split("/").filter(Boolean)[0]||""); const start=await ort()||R.startAnsicht(prof);
 const MENU=".side .side-nav button:not(.side-grp-pin):not(.nav-fav-stern)", TAB=".shell .content>.zentrale button.zentrale-glied";
 const liste=sel=>p.evaluate(sel=>[...document.querySelectorAll(sel)].map((e,i)=>({i,t:(e.textContent||e.getAttribute("aria-label")||"").trim().slice(0,40),v:e.getClientRects().length>0,g:e.classList.contains("side-grp-h")})).filter(x=>x.v),sel);
 const klick=(sel,i)=>p.evaluate(([sel,i])=>document.querySelectorAll(sel)[i]?.click(),[sel,i]);
 const erreicht=new Map([[start,"0 clic"]]); 
 for(const t of await liste(TAB)){await klick(TAB,t.i);await p.waitForTimeout(250);const o=await ort();if(!erreicht.has(o))erreicht.set(o,"1 : onglet "+t.t);await s.geh("/"+start);}
 const men=await liste(MENU);
 for(const m of men){ await klick(MENU,m.i);await p.waitForTimeout(350);const o=await ort();const w=m.t;if(!erreicht.has(o)||erreicht.get(o)[0]==="2")erreicht.set(o,"1 : "+w);
  for(const t of await liste(TAB)){await klick(TAB,t.i);await p.waitForTimeout(220);const q=await ort();if(!erreicht.has(q))erreicht.set(q,"2 : "+w+" › "+t.t);} await s.geh("/"+start);await p.waitForTimeout(100);}
 const soll=[...new Set(R.ansichtenVon(prof))]; const fehlt=soll.filter(v=>!erreicht.has(v)); console.log(JSON.stringify({prof,start,menu:men.length,entrees:men.map(m=>m.t),ecrans:soll.length,atteints:soll.length-fehlt.length,fehlt,plus:[...erreicht.keys()].filter(x=>!soll.includes(x))})); await s.zu();
 }catch(e){console.log(JSON.stringify({prof,err:e.message.slice(0,160)}))} }
await bank.zu();process.exit(0);
