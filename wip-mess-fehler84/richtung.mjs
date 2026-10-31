// Prüft die Richtung von FEHLER-1 §② : taugt ein Schlüssel aus der if-not-Liste
// (nach C1.b weiter projiziert) als Ersatz-Vorbedingung für die Probe ③?
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../src/__tests__/bugs947/l15/_pglite-dekor.js";
const DISPO=["master","chefin","teamleiter","einsatzleiter","unterkunft","fahrgemeinschaft","statistiker","kraftstoff","fuhrpark","verwaltung","lohn","material","lnb","projektmanager","qm"];
const AKT=[...DISPO,"mitarbeiter"];
const SUB=Object.fromEntries(AKT.map((r,i)=>[r,`00000000-0000-4000-8000-0000000a7${String(i+1).padStart(3,"0")}`]));
const db=new PGlite({extensions:{pgcrypto}});
await db.exec(DECOR);
for(const f of migrationsListe()) await spielen(db,f);
await db.exec(fs.readFileSync(SEED,"utf8"));
await supabaseTischrechte(db);
await db.exec("grant usage on schema auth to authenticated; grant execute on function auth.uid() to authenticated;");
const q=async(s,p)=>(await db.query(s,p)).rows;
await q(`insert into public.mitarbeiter (name, source_key) values ('Rolle Probe','gpt-rt')`);
for(const r of AKT){ await q("insert into auth.users (id,email) values ($1,$2)",[SUB[r],r+"@x.test"]);
  if(r==="mitarbeiter") await q("insert into public.profiles (id,email,role,mitarbeiter_id,name) values ($1,$2,'mitarbeiter','gpt-rt','Rolle Probe')",[SUB[r],r+"@x.test"]);
  else await q("insert into public.profiles (id,email,role,drole) values ($1,$2,'dispo',$3)",[SUB[r],r+"@x.test",r]); }
const chat="chat:konv:a_lohn_m1";
await q("insert into public.app_state (key,value,version) values ($1,$2,2)",[chat,JSON.stringify({messages:[{id:"1",ts:"2026-10-28T08:00Z",text:"x"}]})]);
for(const k of ["state:msgs","state:material","state:fahrgemeinschaft"])
  await q("insert into public.app_state (key,value,version) values ($1,$2,2)",[k,JSON.stringify([{maId:"fremd",text:"x"}])]);
const als=async(r,fn)=>{ await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:SUB[r],role:"authenticated"})]);
  await db.exec("set role authenticated"); try{ return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims','',false)"); } };
console.log("### Nach C1.b : was verbirgt die if-not-Liste noch (app_state_ma_verborgen) ?");
console.log("| Schlüssel | MA-Sitzung verborgen? | MA liest Zeile? | chefin liest Zeile? |");
for(const k of ["state:msgs","state:material","state:fahrgemeinschaft",chat]){
  await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:SUB.mitarbeiter,role:"authenticated"})]);
  const v=(await q("select public.app_state_ma_verborgen($1) v",[k]))[0].v;   // Eigner, die Tuer ist revoked
  await db.query("select set_config('request.jwt.claims','',false)");
  const ma=await als("mitarbeiter",async()=>(await q("select key from public.app_state where key=$1",[k])).length);
  const ch=await als("chefin",async()=>(await q("select key from public.app_state where key=$1",[k])).length);
  console.log(`| ${k} | ${v} | ${ma} | ${ch} |`);
}
console.log("\n### Taugt so ein Schlüssel als Gruppe für chat_faden_bilanz ? (ext32 Zeile 66 : where a.key like 'chat:konv:%')");
const g=[[ "state:msgs" ],[ "state:material" ],[ chat ]];
for(const r of ["chefin","mitarbeiter"]){
  const z=await als(r,async()=>await q("select gruppe, anzahl from public.chat_faden_bilanz($1::jsonb,$2,true)",[JSON.stringify(g),SUB[r]]));
  console.log(`| ${r} | gerenderte Gruppen: ${JSON.stringify(z.map(x=>Number(x.gruppe)))} (0=state:msgs, 1=state:material, 2=chat:konv) |`);
}
await db.close();
