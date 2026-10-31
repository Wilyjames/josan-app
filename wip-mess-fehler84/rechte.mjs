import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../src/__tests__/bugs947/l15/_pglite-dekor.js";
const DISPO = ["master","chefin","teamleiter","einsatzleiter","unterkunft","fahrgemeinschaft","statistiker","kraftstoff","fuhrpark","verwaltung","lohn","material","lnb","projektmanager","qm"];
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
console.log("### Lesematrix-Zeilen (Stand Zugkopf)");
for(const z of await q("select grundschluessel, permission, scharf from public.app_state_lesematrix order by grundschluessel")) console.log(`| ${z.grundschluessel} | ${z.permission} | scharf=${z.scharf} |`);
const kand=(await q("select distinct permission from public.app_state_lesematrix order by permission")).map(z=>z.permission);
const extra=["chat.select","rentabilitaet.select","personal.select","lohn.select","dokument.select"];
const alle=[...new Set([...kand.flatMap(p=>p.split("|").map(s=>s.trim())),...extra])];
console.log("\n### authorize(<permission>) je Profil");
console.log("| permission | "+AKT.join(" | ")+" |");
console.log("|"+"---|".repeat(AKT.length+1));
for(const p of alle){
  const zs=[];
  for(const r of AKT){
    await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:SUB[r],role:"authenticated"})]);
    await db.exec("set role authenticated");
    let v; try{ v=(await q("select public.authorize($1) a",[p]))[0].a?"J":"n"; }catch(e){ v="E"; }
    await db.exec("reset role"); await db.query("select set_config('request.jwt.claims','',false)");
    zs.push(v);
  }
  console.log(`| ${p} | ${zs.join(" | ")} |`);
}
console.log("\n### Anzahl Permissions in role_permissions je Rolle");
for(const z of await q("select rolle::text r, count(*)::int n from public.role_permissions group by 1 order by 1")) console.log(`| ${z.r} | ${z.n} |`);
await db.close();
