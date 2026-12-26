// temps réel, sans horloge avancée : R="chefin:1440,…" ouverts ensemble pendant MIN minutes ; appels et Ko par minute
import fs from "node:fs"; import zlib from "node:zlib"; import crypto from "node:crypto"; const S=process.env.S,W=process.env.W; const {bankStarten}=await import(W+"/scripts/planspiel-abnahme-1222/bank.mjs");
const TSV=S+"/"+process.env.TSV+".tsv"; const b=await bankStarten({karte:TSV,dist:process.env.DIST,bauen:false});
const zu={};for(const l of fs.readFileSync(TSV,"utf8").split("\n")){const [k,v]=l.split("\t");if(/^(lies|schreib)_zeile\./.test(k))zu[k]=v.trim()}
await b.db.query("update public.app_config set value=value||$1::jsonb where key='read_from'",[JSON.stringify(zu)]);
{await b.db.query("select set_config('request.jwt.claims','{\"role\":\"service_role\"}',false)");const ks=(await b.db.query("select key from public.app_state where key ~ '^(state|app):' and value is not null")).rows;for(const {key} of ks)try{await b.db.query("update public.app_state set value=(value::jsonb)::text||' ',version=version+1 where key=$1",[key])}catch{}}
const kurz=u=>decodeURIComponent(u.replace(/^.*\/(rest|functions|auth|storage)\/v1\//,(m,x)=>x==="rest"?"":x+":")),R={},alle=[];
for(const w of process.env.R.split(",")){const [drole,br]=w.split(":");const s=await b.sitzung({drole,breite:+br,planspiel:false}),L=R[w]=[];let t0=performance.now();
 s.page.on("response",async r=>{const u=r.url();if(!/bank\.supabase\.co/.test(u)||r.request().method()==="OPTIONS")return;const t=performance.now()-t0,min=Math.floor(t/60000),e={ph:min<1?"auf":"std",min,t:Math.round(t),m:r.request().method(),n:kurz(u).slice(0,400),p:(r.request().postData()||"").slice(0,3000)};L.push(e);try{const x=await r.text();e.b=x.length;e.gz=x.length?zlib.gzipSync(x).length:0;e.a=x.slice(0,200);e.h=crypto.createHash("md5").update(x).digest("hex").slice(0,8)}catch{e.b=0;e.gz=0}});
 s.page.on("crash",()=>console.log("ABSTURZ",w,Math.round((performance.now()-t0)/1000)));await s.page.reload();alle.push([w,s])}
// la sonnette de la base (app_state_signal) sonne chez tous, comme en production
let seit=(await b.db.query("select max(updated_at) m from public.app_state_signal")).rows[0].m,klingelt=0;const glocke=async()=>{try{const r=(await b.db.query("select key,updated_at from public.app_state_signal where updated_at>$1 order by updated_at",[seit])).rows;for(const z of r){seit=z.updated_at;klingelt++;for(const [,s] of alle)s.klingel(z.key)}}catch(e){console.log("glocke",e.message)}setTimeout(glocke,250)};glocke();

await new Promise(r=>setTimeout(r,(+process.env.MIN+1)*60000));
for(const [w,s] of alle){const L=R[w].filter(e=>e.ph==="std"&&e.min<=+process.env.MIN);console.log("##",w,"ouverture",R[w].filter(e=>e.ph==="auf").length,"|",process.env.MIN,"min :",L.length,"appels",Math.round(L.reduce((q,x)=>q+(x.gz||0),0)/1024),"Ko gz | 4xx",[...new Set(s.http4)].slice(0,3).join(";").slice(0,200),"| konsole",[...new Set(s.konsole)].slice(0,3).join(" ;; ").slice(0,300))}
console.log('Klingeln',klingelt);fs.writeFileSync(process.env.AUS,JSON.stringify(R));process.exit(0);
