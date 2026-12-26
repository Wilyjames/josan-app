// rejoue les demandes enregistrées, chaque transaction annulée ; compte parcours et fonctions
import fs from "node:fs"; import { createRequire } from "node:module";
const S="/tmp/claude-0/s/687327223214/scratchpad";const pg=createRequire(S+"/pg/x.js")("pg");pg.types.setTypeParser(20,Number);
const {PgRest,fakeSession}=await import(process.cwd()+"/scripts/r33/boot-bank/pgrest.mjs");const {KONTEN}=await import(process.cwd()+"/scripts/r33/boot-bank/welt.mjs");
const c=new pg.Client({host:"127.0.0.1",port:5499,user:"postgres",database:process.argv[2]||"monde"});await c.connect();
const T=["role_permissions","profiles","app_state_lesematrix","dokument_typen"];let akt=null;
const q=async(s,p)=>{const r=await c.query(s,p&&p.map(x=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&!(x instanceof Date)?JSON.stringify(x):x));return{rows:r.rows,affectedRows:r.rowCount,fields:r.fields}};
const db={query:q,exec:async s=>{const r=await c.query(s);return Array.isArray(r)?r:[r]},transaction:async f=>{await c.query("select pg_stat_force_next_flush()");await c.query("begin");try{const r=await f(db);
 await c.query("reset role");const a=(await c.query("select relname,seq_scan,seq_tup_read,idx_scan from pg_stat_xact_user_tables where seq_scan>0")).rows;
 const b=(await c.query("select funcname||'#'||funcid f,calls,total_time,self_time from pg_stat_xact_user_functions")).rows;akt={a,b};return r}finally{await c.query("rollback")}}};
const rufe=JSON.parse(fs.readFileSync(S+"/pg/rufe.json"));const out={};
for(const k of Object.keys(rufe)){const n=KONTEN.find?KONTEN.find(x=>x.drole===k):KONTEN[k];if(!n){console.log("?",k,JSON.stringify(KONTEN).slice(0,400));process.exit()}
 const rest=new PgRest(db,new Map());const tok="Bearer "+fakeSession(n).access_token;const tab={},fn={},wer={};let N=0,ms=0;
 for(const [m,u,b,h] of rufe[k]){if(!u.includes("/rest/v1/"))continue;akt=null;const t=performance.now();await rest.behandeln({method:m,url:u,headers:{...h,authorization:tok},body:b});const d=performance.now()-t;ms+=d;N++;if(!akt)continue;
  const p=new URL(u).pathname.slice(9);
  for(const r of akt.a){const z=tab[r.relname]??=[0,0];z[0]+=r.seq_scan;z[1]+=r.seq_tup_read;if(T.includes(r.relname)){const w=wer[r.relname]??={};const y=w[p]??=[0,0,0];y[0]++;y[1]+=r.seq_scan;y[2]+=r.seq_tup_read}}
  for(const r of akt.b){const z=fn[r.f]??=[0,0,0];z[0]+=r.calls;z[1]+=r.total_time;z[2]+=r.self_time}}
 out[k]={N,ms,tab,fn,wer};
 console.log("\n##",k,N,"demandes",Math.round(ms),"ms");console.log(Object.entries(tab).sort((a,b)=>b[1][0]-a[1][0]).slice(0,14).map(x=>x[0]+" "+x[1]).join(" | "));
 for(const t of T)if(wer[t])console.log(" ",t,Object.entries(wer[t]).sort((a,b)=>b[1][1]-a[1][1]).slice(0,8).map(x=>x[0]+" "+x[1]).join(" | "));
 console.log(" self:",Object.entries(fn).sort((a,b)=>b[1][2]-a[1][2]).slice(0,22).map(x=>x[0].split("#")[0]+" "+x[1][0]+"× "+x[1].slice(1).map(Math.round)).join(" | "))}
fs.writeFileSync(S+"/pg/spiel-"+(process.argv[2]||"monde")+".json",JSON.stringify(out));await c.end();
