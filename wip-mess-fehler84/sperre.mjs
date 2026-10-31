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
const keys=["chat:konv:a_lohn_m1","chat:konv:b_verwaltung_m2","chat:konv:b_verwaltung_m2_frag","chat:konv:s_baustelle_k1"];
for(const k of keys) await q("insert into public.app_state (key,value,version) values ($1,$2,2)",[k,JSON.stringify({messages:[{id:"1",ts:"2026-10-28T08:00Z",text:"x"}]})]);
console.log("grundschluessel:", (await q("select public.app_state_grundschluessel($1) g",[keys[2]]))[0].g);
console.log("ist_personal:", (await q("select public.app_state_ist_personal($1) p",[keys[2]]))[0].p, " ist_lohn:", (await q("select public.app_state_ist_lohn($1) l",[keys[0]]))[0].l);
await q(`insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values ($1,'verwaltung.daten_lesen',true,'probe')
         on conflict (grundschluessel) do update set permission=excluded.permission, scharf=excluded.scharf`,[keys[2]]);
console.log("\n| Profil | chat:konv lesbar (von 4) |");
for(const r of AKT){
  await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:SUB[r],role:"authenticated"})]);
  await db.exec("set role authenticated");
  const n=(await q("select key from public.app_state where key like 'chat:konv:%'")).length;
  await db.exec("reset role"); await db.query("select set_config('request.jwt.claims','',false)");
  console.log(`| ${r} | ${n} |`);
}
await db.close();
