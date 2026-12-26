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

await new Promise(r=>setTimeout(r,+process.env.WARTE*1000));
const [w,s]=alle[0],L=R[w];await b.db.query("select set_config('request.jwt.claims','{\"role\":\"service_role\"}',false)");
for(const key of process.env.KEYS.split(",")){const vor=L.length,t1=performance.now();let ok="";
 try{const r=await b.db.query("update public.app_state set value=(value::jsonb)::text||' ',version=version+1,updated_at=clock_timestamp() where key=$1 returning version",[key]);if(!r.rows.length){console.log(key,"absente");continue}
 const n=s.klingel(key);await new Promise(r=>setTimeout(r,9000));const neu=L.slice(vor).filter(e=>(e.n+e.p).includes(key));console.log(key,"v",r.rows[0].version,"sonnerie",await n,"| relectures",neu.length,neu.slice(0,4).map(e=>e.n.slice(0,70)+" → "+(e.a||"").slice(0,60)+" "+e.b+"o").join(" ;; "),"| neuve servie",neu.some(e=>new RegExp('"version":\\s*'+r.rows[0].version+'\\b').test(e.a||"")||(e.b||0)>200))}catch(x){console.log(key,"ERR",x.message)}}
process.exit(0);
