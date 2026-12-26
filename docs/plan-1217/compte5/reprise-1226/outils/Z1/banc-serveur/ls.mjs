import fs from "node:fs";import {createRequire} from "node:module";const S=process.env.S,pg=createRequire(S+"/pg/x.js")("pg");
const R=JSON.parse(fs.readFileSync(S+"/pg/rufe.json"));let args=null;for(const d in R)for(const x of R[d]){const m=/planspiel_lese_sicht_1223/.test(x[1]);if(m){args=JSON.parse(x[2]);break}if(/buendel_lesen_1223/.test(x[1])&&/lese_sicht/.test(x[2])&&!args){const b=JSON.parse(x[2]);const f=JSON.stringify(b).match(/.{80}lese_sicht.{200}/);console.log(f&&f[0]);const w=(o)=>{if(o&&typeof o==="object"){if(o.p_tabellen)args=o;for(const k in o)w(o[k])}};w(b)}}
if(!args){console.log("pas d'arguments");process.exit()}
console.log(args.p_tabellen.length,"tables",(args.p_schluessel||[]).length,"clés");
for(const d of process.argv.slice(2)){const c=new pg.Client({host:"127.0.0.1",port:5499,user:"postgres",database:d});await c.connect();
const id=(await c.query("select id from profiles where drole='chefin' limit 1")).rows[0].id;
const zeit=async(q,p,n=7)=>{const t=[];for(let i=0;i<n;i++){await c.query("begin");await c.query("select set_config('role','authenticated',true),set_config('request.jwt.claims',$1,true)",[JSON.stringify({sub:id,role:"authenticated"})]);const a=performance.now();await c.query(q,p);t.push(performance.now()-a);await c.query("commit")}t.shift();t.sort((a,b)=>a-b);return +t[t.length>>1].toFixed(1)};
const f="select public.planspiel_lese_sicht_1223($1,$2)";console.log(d,"tout",await zeit(f,[args.p_tabellen,args.p_schluessel||[]]),"tables",await zeit(f,[args.p_tabellen,[]]),"clés",await zeit(f,[[],args.p_schluessel||[]]),"vide",await zeit(f,[[],[]]));
const L=[];for(const t of args.p_tabellen)L.push([t,await zeit(f,[[t],[]],4)]);L.sort((a,b)=>b[1]-a[1]);console.log(L.slice(0,14).map(x=>x.join(" ")).join(" | "),"médiane",L[L.length>>1][1]);await c.end()}
process.exit()
