import { createRequire } from "node:module";const pg=createRequire("/tmp/claude-0/s/687327223214/scratchpad/pg/x.js")("pg");
for(const d of ["vor","nach"]){const neu=async()=>{const c=new pg.Client({host:"127.0.0.1",port:5499,user:"postgres",database:d});await c.connect();return c};
const ruf=async(c)=>{await c.query("begin");await c.query("select set_config('role','authenticated',true),set_config('request.jwt.claims',$1,true)",[JSON.stringify({sub:"00000000-0000-4000-8000-000000045057",role:"authenticated"})]);const a=performance.now();await c.query("select public.konto_vor_anfrage()");const m=performance.now()-a;await c.query("commit");return m};
const k=[];for(let i=0;i<8;i++){const c=await neu();k.push(await ruf(c));await c.end()}const c=await neu();const t=[];for(let i=0;i<300;i++)t.push(await ruf(c));await c.end();k.sort((a,b)=>a-b);t.sort((a,b)=>a-b);console.log(d,"froid",k[4].toFixed(2),"chaud",t[150].toFixed(2),"p95",t[285].toFixed(2))}
process.exit()
