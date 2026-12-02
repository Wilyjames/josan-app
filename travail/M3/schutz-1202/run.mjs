import fs from "node:fs";
import { PGlite } from "/home/user/wt-rev-schutz/node_modules/@electric-sql/pglite/dist/index.js";
const W="/home/user/wt-rev-schutz/supabase/migrations/";
const m480=fs.readFileSync(W+"20261202000480_netz_schutz_erweitert.sql","utf8");
const m35=fs.readFileSync(W+"20261201003500_netz_motor_schutz_4.sql","utf8");
const cut=(t)=>{const i=t.indexOf("create or replace function public.netz_motor_schutz(");const j=t.indexOf("$$;",i)+3;return t.slice(i,j);};
const db=new PGlite();
await db.exec(`create table public.app_config(key text primary key, value jsonb);
create table public.tagesbericht_ablaeufe(id text primary key, name text, schritte jsonb, archiviert_am timestamptz);
create function public.netz_motor_werte() returns jsonb language sql as $$ select '{"schutz_extra":[]}'::jsonb $$;`);
const old=cut(m35).replace("netz_motor_schutz(","netz_motor_schutz_alt(");
await db.exec(old); await db.exec(cut(m480));
await db.exec(`insert into public.app_config values ('read_from','{"netz:schutz_erweitert_1202":"an"}')`);
const L=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));
const out=[];
for (const [lab,exp] of L){
  const r=(await db.query("select public.netz_motor_schutz(null,null,$1) n, public.netz_motor_schutz_alt(null,null,$1) a",[lab])).rows[0];
  // as Ablauf name too
  await db.query("insert into public.tagesbericht_ablaeufe values ('x_probe',$1,'[]') on conflict (id) do update set name=excluded.name",[lab]);
  const r2=(await db.query("select public.netz_motor_schutz('x_probe',null,null) n",[])).rows[0];
  out.push([lab,exp,r.n,r.a,r2.n]);
}
for(const o of out) console.log(o.map(x=>x??"null").join(" | "));
const s=(await db.query("show lc_ctype")).rows; console.error(JSON.stringify(s));
