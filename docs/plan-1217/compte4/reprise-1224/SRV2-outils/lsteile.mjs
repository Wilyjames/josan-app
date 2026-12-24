// planspiel_lese_sicht_1223, table par table, sur une base locale : node lsteile.mjs <db> <drole>
import fs from "node:fs";
const S="/tmp/claude-0/s/175307148271/scratchpad/",pg=(await import(S+"pgtool/node_modules/pg/lib/index.js")).default;
const [,,db,drole]=process.argv;const c=new pg.Client({host:"127.0.0.1",port:5499,user:"postgres",database:db});await c.connect();
const v=(await import(S+"prod/src/modules/planspielFassung/direkt/arbeiter/vorrat.gen.js"));const l=Object.values(v).flat(2).filter(x=>typeof x==="string"&&x.startsWith('{"p_tabellen"')).map(JSON.parse);
const {p_tabellen:T,p_schluessel:K}=l[0];
const k=(await c.query("select id from profiles where coalesce(drole::text,role::text)=$1 limit 1",[drole])).rows[0].id;
await c.query("begin");await c.query("select set_config('role','authenticated',true),set_config('request.jwt.claims',$1,true),set_config('request.method','POST',true)",[JSON.stringify({sub:k,role:"authenticated"})]);
const m=async(t,k)=>{const a=performance.now();const r=await c.query("select public.planspiel_lese_sicht_1223($1,$2) r",[t,k]);return [performance.now()-a,r.rows[0].r]};
await m(["app_config"],[]);
const o=[];for(let i=0;i<3;i++)o.push((await m(T,K))[0].toFixed(0));console.log(db,drole,T.length,"tables",K?.length,"clés | tout",o.join(" "),"| tables",(await m(T,[]))[0].toFixed(0),"| clés",(await m([],K||[]))[0].toFixed(0));
const e=[];for(const t of T){const [z,r]=await m([t],[]);e.push([z,t,r.tabellen[t]])}e.sort((a,b)=>b[0]-a[0]);
for(const x of e.slice(0,14))console.log(x[0].toFixed(1).padStart(8),x[1],x[2]);await c.end();
