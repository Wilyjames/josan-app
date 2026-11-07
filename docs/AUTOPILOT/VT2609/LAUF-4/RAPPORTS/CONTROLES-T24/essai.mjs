import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
const Q = JSON.parse(readFileSync(process.argv[2], "utf8"));
const db = new PGlite();
await db.exec(`
create schema cron; create table cron.job(jobname text, schedule text, command text);
insert into cron.job values ('bestaetigung-ep-erinnern','41 6 * * *','x');
create schema supabase_migrations; create table supabase_migrations.schema_migrations(version text);
insert into supabase_migrations.schema_migrations values ('20261106120000'),('20261107180000');
create table app_config(key text primary key, value jsonb); insert into app_config values ('read_from','{"bestaetigung:erinnerung_server":"aus","bestaetigung:erinnerung_ep_server":"an"}');
create table app_state(key text primary key, value text);
create table mitarbeiter(id uuid primary key default gen_random_uuid(), source_key text, aktiv boolean, austritt date, deleted_at timestamptz);
create table profiles(id int, role text, drole text, droles text[], mitarbeiter_id text, mitarbeiter_uuid uuid, aktiv boolean, email text);
create table notifications(typ text, zurueckgezogen_am timestamptz, created_at timestamptz default now());
create table plan_wochen(id int primary key, tag text, monday date, deleted_at timestamptz);
create table plan_bloecke(id int primary key, woche_id int, block_index int);
create table schichten(id int primary key, block_id int, wochentag int);
create table schicht_zeilen(id int primary key, schicht_id int, zeilen_index int, roh jsonb);
create function s2_profile_austritt_abgleichen() returns int language sql as $$ select 1 /* p.role::text = 'mitarbeiter' */ $$;
create function conf2_schicht_ende_plan() returns int language sql as $$ select 1 $$;
create function conf2_vorbei_garde() returns trigger language plpgsql as $$ begin perform conf2_schicht_ende_plan(); return new; end $$;
create function app_state_ist_pruefung_garde() returns trigger language plpgsql as $$ begin return new; end $$;
create trigger trg_15y_conf_v1 before update on app_state for each row execute function conf2_vorbei_garde();
create trigger trg_ist before update on app_state for each row execute function app_state_ist_pruefung_garde();
insert into mitarbeiter(source_key, aktiv, austritt) values ('gf-x', true, null), ('adm-y', false, null), ('ma-1', true, null);
insert into profiles values (1,'disposition','chefin',null,'gf-x',null,true,'a'),(2,'disposition','teamleiter','{master}','adm-y',null,true,'b'),
 (3,'disposition','einsatzleiter',null,null,null,true,'c'),(4,'mitarbeiter',null,null,'ma-1',null,true,'d'),(5,'disposition','teamleiter',null,'zz',null,true,'e');
insert into notifications(typ, zurueckgezogen_am) values ('bestaetigung_erinnerung', null),('bestaetigung_offen', now());
insert into plan_wochen values (1,'26.10-01.11.26','2026-10-26',null),(2,'09.11-15.11.26','2026-11-09',null);
insert into plan_bloecke values (1,1,0),(2,2,0);
insert into schichten values (1,1,0),(2,2,0);
insert into schicht_zeilen values (1,1,0,'["f","Anna","","","m1",""]'),(2,2,0,'["f","Bert","","","m2",""]'),(3,2,1,'["f","","","","",""]');
`);
await db.query("insert into app_state values ($1,$2),($3,$4),($5,$6),($7,$8)", [
 "state:conf2", JSON.stringify({
   "26.10-01.11.26_anna": { schichten: {
     "b0:t0:p0": { st: "bestaetigt", ts: "2026-10-30T10:00:00Z" },                                  // après coup par le MA
     "b0:t0:p1": { st: "pendeln", ts: "2026-11-05T10:00:00Z", grund: "Abwesenheit (krank) am 26.10.2026 — Zuweisung erneut prüfen" } } },
   "09.11-15.11.26_bert": { schichten: {
     "b0:t0:p0": { st: "abgelehnt", ts: "2026-11-06T10:00:00Z", grund: "" },                         // refus sans motif, sans snap, à venir
     "b0:t0:p1": { st: "abgelehnt", ts: "2026-11-06T10:00:00Z", grund: "zu früh", snap: {}, v: "x", stellvertretend: true } } } }),
 "state:monatsabschluss", JSON.stringify({ "2026-10": { status: "geschlossen" } }),
 "state:ist", JSON.stringify({ "26.10-01.11.26_0_0_0": { name: "Anna" }, "09.11-15.11.26_0_0_1": { name: "Bert" }, "09.11-15.11.26_0_0_5": { name: "X" }, "frei": {} }),
 "state:brett", JSON.stringify([{ name: "A" }, { name: "B" }])]);
let ok = true;
for (const [k, sql] of Object.entries(Q)) {
  try { const r = await db.query(sql); console.log(k, JSON.stringify(r.rows.length > 1 ? r.rows.filter((x) => x.typ !== "absent") : r.rows[0])); }
  catch (e) { ok = false; console.log(k, "ERREUR", e.message); }
}
process.exit(ok ? 0 : 1);
