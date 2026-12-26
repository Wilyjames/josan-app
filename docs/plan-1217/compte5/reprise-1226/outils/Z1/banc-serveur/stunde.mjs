// ouverture (froide, puis chaude) puis une heure ouverte sans rien toucher, horloge de la page avancée ; appels et Ko vers Supabase
import fs from "node:fs"; import zlib from "node:zlib"; const S=process.env.S,W=process.env.W; const {bankStarten}=await import(W+"/scripts/planspiel-abnahme-1222/bank.mjs");
const TSV=S+"/"+(process.env.TSV||"h18an")+".tsv"; const b=await bankStarten({karte:TSV,dist:process.env.DIST,bauen:!!process.env.BAUEN});
const zu={};for(const l of fs.readFileSync(TSV,"utf8").split("\n")){const [k,v]=l.split("\t");if(/^(lies|schreib)_zeile\./.test(k))zu[k]=v.trim()}
await b.db.query("update public.app_config set value=value||$1::jsonb where key='read_from'",[JSON.stringify(zu)]);
{await b.db.query("select set_config('request.jwt.claims','{\"role\":\"service_role\"}',false)");const ks=(await b.db.query("select key from public.app_state where key ~ '^(state|app):' and value is not null")).rows;let n=0;for(const {key} of ks)try{await b.db.query("update public.app_state set value=(value::jsonb)::text||' ',version=version+1 where key=$1",[key]);n++}catch{}console.log("formes",n)}
const R={};const kurz=u=>decodeURIComponent(u.replace(/^.*\/(rest|functions|auth|storage)\/v1\//,(m,x)=>x==="rest"?"":x+":"));
for(const w of process.env.R.split(",")){const [drole,br]=w.split(":");const s=await b.sitzung({drole,breite:+br,planspiel:false,uhr:new Date()});let L=[],ph="kalt",min=0,t0=performance.now();
 s.page.on("response",async r=>{const u=r.url();if(!/bank\.supabase\.co/.test(u)||r.request().method()==="OPTIONS")return;const e={ph,min,t:Math.round(performance.now()-t0),m:r.request().method(),n:kurz(u).slice(0,400),p:(r.request().postData()||"").slice(0,/melden/.test(u)?200000:3000),st:r.status()};L.push(e);try{const x=await r.text();e.b=x.length;e.gz=x.length?zlib.gzipSync(x).length:0;e.a=x.slice(0,300);e.h=(await import("node:crypto")).createHash("md5").update(x).digest("hex").slice(0,8)}catch{e.b=0;e.gz=0}});
 const still=async()=>{await s.page.waitForTimeout(400);await s.ruhig(15000,700)};
 ph="auf";await s.page.reload();await s.page.waitForSelector("nav",{timeout:60000}).catch(()=>{});for(let i=0;i<20;i++){await s.page.clock.runFor(1000);await s.page.waitForTimeout(250)}await still();
 const ORT=(process.env.ORT||"").split(",").filter(Boolean);if(ORT.length){ph="weg";for(const o of ORT)await s.geh(o);await still()}
 ph="std";const M=+(process.env.MIN||60);for(min=0;min<M;min++){for(let i=0;i<4;i++){await s.page.clock.runFor(15000);await s.ruhig(4000,120)}}
 await still();R[w]=L;const z=p=>{const l=L.filter(x=>x.ph===p);return l.length+" / "+Math.round(l.reduce((q,x)=>q+(x.gz||0),0)/1024)+" Ko gz / "+Math.round(l.reduce((q,x)=>q+(x.b||0),0)/1024)+" Ko"};
 console.log("##",w,"ouverture",z("auf"),"| heure",z("std"));for(const p of ["auf","std"]){const Z={};for(const e of L.filter(x=>x.ph===p)){const k=e.m+" "+e.n.replace(/\?.*/,"");(Z[k]=Z[k]||[]).push(e)}for(const [k,l] of Object.entries(Z).sort((a,b)=>b[1].length-a[1].length).slice(0,+(process.env.TOP||25)))console.log(" ",p,l.length,k,Math.round(l.reduce((q,x)=>q+(x.gz||0),0)/1024*10)/10+"Ko","distinctes",new Set(l.map(x=>x.n+x.p+x.h)).size)}
 console.log("  erreurs",[...new Set(s.http4)].slice(0,4).join(" ;; ").slice(0,500));await s.zu();fs.writeFileSync(process.env.AUS,JSON.stringify(R))}
fs.writeFileSync(process.env.AUS,JSON.stringify(R));await b.zu();process.exit(0);
