// compte des lectures par lignes, clés lies_zeile/schreib_zeile allumées comme en production
import fs from "node:fs";const S=process.env.S,W=process.env.W||S+"/prod";const {bankStarten}=await import(W+"/scripts/planspiel-abnahme-1222/bank.mjs");
const b=await bankStarten({karte:S+"/heute.tsv",dist:process.env.DIST||S+"/d-w5",bauen:!!process.env.BAUEN});
const zu={};for(const l of fs.readFileSync(S+"/heute.tsv","utf8").split("\n")){const [k,v]=l.split("\t");if(/^(lies|schreib)_zeile\./.test(k))zu[k]=v.trim()}
await b.db.query("update public.app_config set value=value||$1::jsonb where key='read_from'",[JSON.stringify(zu)]);
if(process.env.OHNE)await b.db.query("drop function public.kv_zeilen_neu_lesen(text[],text[])");
if(process.env.FORM){await b.db.query("select set_config('request.jwt.claims','{\"role\":\"service_role\"}',false)");const ks=(await b.db.query("select key from public.app_state where key ~ '^state:' and value is not null")).rows;let n=0;for(const {key} of ks)try{await b.db.query("update public.app_state set value=(value::jsonb)::text||' ',version=version+1 where key=$1",[key]);n++}catch(e){console.log(key,e.message.slice(0,80))}await b.db.query("select set_config('request.jwt.claims','',false)");console.log("formes",n,(await b.db.query("select count(*)::int n from public.kv_zeilen_form f join public.app_state s on s.key=f.schluessel and s.version=f.kv_version")).rows[0].n)}
const ORTE=["/lage","/plan","/mein_zwilling","/tagesberichte_team","/unbest","/ln","/stamm","/dokumente","/fuel","/antr","/lage","/plan","/dokumente"];const R={};
for(const drole of (process.env.R||"chefin,einsatzleiter,mitarbeiter").split(",")){const s=await b.sitzung({drole,breite:drole==="mitarbeiter"?390:1440,planspiel:false}),L=R[drole]=[];
 s.page.on("response",async r=>{const u=r.url();const m=/rpc\/(kv_\w+)$/.exec(u);const a=/app_state\?.*key=(eq|in)/.test(u);if(!m&&!a)return;const t=await r.text().catch(()=>"");L.push({t:Math.round(performance.now()),n:m?m[1]:"app_state",u:m?r.request().postData():decodeURIComponent(u.split("?")[1]),z:(()=>{try{const d=JSON.parse(t);return (Array.isArray(d)?d:[d]).filter(Boolean).map(z=>[z.key||null,z.version,z.quelle,z.grund,(z.value||"").length])}catch{return t.slice(0,80)}})(),b:t.length})});
 await s.page.reload();await s.page.waitForTimeout(9000);await s.ruhig(12000,1200);
 if(drole!=="mitarbeiter")for(const o of ORTE){await s.geh(o);await s.page.waitForTimeout(2500);await s.ruhig(8000,800)}
 const n={},gesehen=new Map();let doppelt=0,db=0,voll=0,vb=0;for(const x of L){n[x.n]=n[x.n]||[0,0];n[x.n][0]++;n[x.n][1]+=x.b;if(/^kv_zeilen_(neu_)?lesen/.test(x.n)&&Array.isArray(x.z))for(const z of x.z){if(!z[4])continue;voll++;vb+=z[4];if(gesehen.get(z[0])===z[1]){doppelt++;db+=z[4]}gesehen.set(z[0],z[1])}}
 console.log(drole,JSON.stringify(n),"valeurs par lignes",voll,vb,"déjà connues",doppelt,db);await s.zu()}
fs.writeFileSync(process.env.AUS||S+"/pg/zeilen.json",JSON.stringify(R));await b.zu();process.exit(0);
