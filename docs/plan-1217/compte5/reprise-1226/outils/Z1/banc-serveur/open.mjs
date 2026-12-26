// compte des lectures par lignes, clés lies_zeile/schreib_zeile allumées comme en production
import fs from "node:fs";const S=process.env.S,W=process.env.W||S+"/prod";const {bankStarten}=await import(W+"/scripts/planspiel-abnahme-1222/bank.mjs");
const b=await bankStarten({karte:S+"/heute.tsv",dist:process.env.DIST||S+"/d-w5",bauen:!!process.env.BAUEN});
const zu={};for(const l of fs.readFileSync(S+"/heute.tsv","utf8").split("\n")){const [k,v]=l.split("\t");if(/^(lies|schreib)_zeile\./.test(k))zu[k]=v.trim()}
await b.db.query("update public.app_config set value=value||$1::jsonb where key='read_from'",[JSON.stringify(zu)]);
if(process.env.SQL)await b.db.exec(fs.readFileSync(process.env.SQL,"utf8"));
if(process.env.OHNE)await b.db.query("drop function public.kv_zeilen_neu_lesen(text[],text[])");
if(process.env.FORM){await b.db.query("select set_config('request.jwt.claims','{\"role\":\"service_role\"}',false)");const ks=(await b.db.query("select key from public.app_state where key ~ '^state:' and value is not null")).rows;let n=0;for(const {key} of ks)try{await b.db.query("update public.app_state set value=(value::jsonb)::text||' ',version=version+1 where key=$1",[key]);n++}catch(e){console.log(key,e.message.slice(0,80))}await b.db.query("select set_config('request.jwt.claims','',false)");console.log("formes",n,(await b.db.query("select count(*)::int n from public.kv_zeilen_form f join public.app_state s on s.key=f.schluessel and s.version=f.kv_version")).rows[0].n)}
const ORTE_=["/lage","/plan","/mein_zwilling","/tagesberichte_team","/unbest","/ln","/stamm","/dokumente","/fuel","/antr","/lage","/plan","/dokumente"];const R={};

for(const drole of (process.env.R||"chefin,einsatzleiter,mitarbeiter").split(",")){const s=await b.sitzung({drole,breite:drole==="mitarbeiter"?390:1440,planspiel:false}),RU=R[drole]=[];
 for(let k=0;k<+(process.env.N||2);k++){const L=[];RU.push(L);const h=r=>{const u=r.url();if(!/supabase\.co\/(rest|functions)/.test(u))return;const t=Math.round(performance.now()-t0);const e={t,n:decodeURIComponent(u.replace(/^.*\/v1\//,"")).slice(0,300),p:(r.request().postData()||"").slice(0,4000),b:0};L.push(e);r.text().then(x=>{e.b=x.length;e.a=x.slice(0,200)}).catch(()=>{})};
 let t0=performance.now();s.page.on("response",h);await s.page.reload();await s.page.waitForTimeout(9000);await s.ruhig(12000,1200);s.page.off("response",h);
 const F=L.filter(x=>x.t<12000),z=f=>{const l=F.filter(f);return l.length+"/"+Math.round(l.reduce((q,x)=>q+x.b,0)/1024)+"K"};
 console.log(drole,k,"tout",z(()=>1),"paquet",z(x=>/oeffnung_buendel/.test(x.n)),"zeilen",z(x=>/kv_zeilen_(neu_)?lesen/.test(x.n)),"tabellen",z(x=>/kv_tabellen/.test(x.n)),"app_state",z(x=>/^app_state\?/.test(x.n)),"eigen",z(x=>/app_state_eigen/.test(x.n)),"wochen",z(x=>/plan_wochen_lesen/.test(x.n)));}
 await s.zu()}
fs.writeFileSync(process.env.AUS||S+"/pg/open.json",JSON.stringify(R));await b.zu();process.exit(0);
