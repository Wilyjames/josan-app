// N6 : chaque profil ouvre chaque écran ; relève chaque texte visible « nicht gelesen / nicht gemessen … ». WER=, D=, AUS=
import fs from "node:fs";const S="/tmp/claude-0/s/742886069821/scratchpad",Z=(process.env.BAUM||S+"/zug")+"/scripts/planspiel-abnahme-1222/";const{bankStarten,KONTEN}=await import(Z+"bank.mjs");const{weltFaelle}=await import(Z+"welt-faelle.mjs");
const wer=process.env.WER.split(","),V=[...new Set([...fs.readFileSync(S+"/zug/src/lib/rechteModulKarte.js","utf8").matchAll(/^\s{2}([a-z_0-9]+):\s*\{ liest/gm)].map(m=>m[1]))].concat(["tagesbericht","mein_zwilling"]).filter(v=>!process.env.V||process.env.V.split(",").includes(v));
const b=await bankStarten({karte:S+"/k-heute.tsv",dist:S+"/bank/"+(process.env.D||"ec-z25"),bauen:false,an:(process.env.AN||"").split(",").filter(Boolean),welt:weltFaelle({})});const aus=[];
const konten=(await b.db.query("select id,email,role,drole,mitarbeiter_id,aktiv from public.profiles")).rows.map(x=>({...x,confirmed:true,created_at:new Date(Date.now()-9e8).toISOString(),last_sign_in_at:new Date(Date.now()-9e6).toISOString()}));
const fremdRest=async({method,pfad})=>method!=="OPTIONS"&&/admin-accounts/.test(pfad)?{status:200,body:JSON.stringify({profiles:konten})}:null;
await b.db.query("update public.app_config set value=value||$1::jsonb where key='read_from'",[JSON.stringify({notifications:"tables","notifications:kv":"aus","chat:bilanz":"server"})]);
for(const w of wer){const s=await b.sitzung({drole:w,breite:1440,planspiel:false,fremdRest});const p=s.page;const gesehen=new Set();
 for(const v of V){await s.geh("/"+v).catch(()=>{});await p.waitForTimeout(900);const ort=new URL(p.url()).pathname.split("/")[1];if(ort!==v||gesehen.has(ort))continue;gesehen.add(ort);
  await p.mouse.move(800,500);for(let i=0;i<10;i++){await p.mouse.wheel(0,900);await p.waitForTimeout(120);}await s.ruhig(9000,500);await p.evaluate(()=>{for(const d of document.querySelectorAll("main details:not([open]), .content details:not([open])"))d.open=true;});await p.waitForTimeout(700);await s.ruhig(6000,400);
  const r=await p.evaluate(()=>{const o=[];for(const e of document.querySelectorAll('[data-anker="zwilling.modul-band.stunden"],[data-anker="audit.kennzahl"],[data-anker="zwilling.befund-zeile"],[data-anker^="fp.effizienz"]'))if(e.getClientRects().length)o.push([e.dataset.anker,(e.innerText||"").replace(/\s+/g," ").slice(0,200),""]);return o;});
  for(const x of r)aus.push({w,v,anker:x[0],t:x[1],um:x[2]});console.log(w,v,r.length);}
 const f={};for(const x of s.http4)f[x.slice(0,150)]=(f[x.slice(0,150)]||0)+1;console.log("4xx",w,JSON.stringify(f).slice(0,900));await s.zu();fs.writeFileSync(S+`/ng-${process.env.AUS||"vor"}-${w}.json`,JSON.stringify(aus.filter(x=>x.w===w)));}
await b.zu();process.exit(0);
