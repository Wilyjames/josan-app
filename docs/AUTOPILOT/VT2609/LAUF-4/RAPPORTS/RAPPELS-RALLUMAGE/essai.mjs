import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
const Q = JSON.parse(readFileSync(process.argv[2], "utf8"));
const db = new PGlite();
await db.exec(`
create schema cron; create table cron.job(jobname text, schedule text, command text);
insert into cron.job values ('ma-fristen-glocken','23 6 * * *','select public.ma_fristen_glocken()');
create table app_config(key text primary key, value jsonb); insert into app_config values ('read_from','{"bestaetigung:erinnerung_server":"aus"}');
create table app_state(key text primary key, value text);
create table plan_wochen(id int primary key, tag text, monday date, kopf jsonb, deleted_at timestamptz);
create table plan_bloecke(id int primary key, woche_id int, block_index int);
create table schichten(id int primary key, block_id int, wochentag int, roh jsonb, belegt boolean);
create table schicht_zeilen(id int primary key, schicht_id int, zeilen_index int, roh jsonb);
create table mitarbeiter(id int, source_key text, name text, deleted_at timestamptz);
create table profiles(id int, aktiv boolean, mitarbeiter_id text);
create table notifications(id int, quelle_id text, zurueckgezogen_am timestamptz);
create function kv_ts(p text) returns timestamptz language plpgsql stable as $$ begin if p is null or p='' then return null; end if; return p::timestamptz; exception when others then return null; end; $$;
create function namens_schluessel(p_name text) returns text language sql immutable as $$ select lower(btrim(regexp_replace(coalesce(p_name, ''), '\\s+', ' ', 'g'))) $$;
insert into plan_wochen values (1,'W46','2026-11-09',null,null),(2,'W45','2026-11-02',null,null);
insert into plan_bloecke values (1,1,0),(2,2,0);
-- W46 : lundi 09.11 (futur) ; mardi 10.11 ; W45 : lundi 02.11 (passé)
insert into schichten values (1,1,0,'["07:00","Kunde","A-1","","","",""]',true),(2,1,1,'["07:00","Kunde","A-1","","","",""]',true),(3,2,0,'["07:00","Kunde","A-1","","","",""]',true);
insert into schicht_zeilen values
 (1,1,0,'["f","Anna Alt","","","m1",""]'),   -- W46 lundi, m1, envoyé il y a 5 j → Stufe 2
 (2,1,1,'["f","Bert Neu","","","m2",""]'),   -- W46 lundi, m2, envoyé hier → Stufe 1
 (3,1,2,'["f","Cora Ok","","","m3",""]'),    -- confirmée → rien
 (4,2,0,'["f","Dora Krank","","","m4",""]'), -- mardi, malade accordé → rien
 (5,3,0,'["f","Emil Alt","","","m5",""]'),   -- W45 passé → rien
 (6,1,3,'["f","Fritz Ohne","","","",""]');   -- sans maId, envoyé → groupe sans cloche
insert into profiles values (1,true,'m1'),(2,true,'m2'),(3,true,'m3');
insert into notifications values (1,'autre:x',null);
`);
const now = new Date("2026-11-07T08:00:00+01:00");
const iso = (d) => new Date(now.getTime() - d * 864e5).toISOString();
await db.query("insert into app_state values ($1,$2),($3,$4),($5,$6)", [
  "state:wa", JSON.stringify({ "W46_anna alt": iso(5), "W46_bert neu": iso(1), "W46_cora ok": iso(5), "W46_dora krank": iso(5), "W45_emil alt": iso(9), "W46_fritz ohne": iso(4) }),
  "state:conf2", JSON.stringify({ "W46_cora ok": { schichten: { "b0:t0:p2": { st: "bestaetigt" } } } }),
  "state:antraege", JSON.stringify([{ id: "k1", typ: "krank", status: "genehmigt", mitarbeiterId: "m4", name: "Dora Krank", von: "2026-11-10", bis: "2026-11-10" }])]);
await db.exec("set josan.simul_jetzt = '2026-11-07 08:00+01'");
let ok = true;
for (const [k, sql] of Object.entries(Q)) {
  try { const r = await db.query(sql); console.log(k, JSON.stringify(r.rows[0])); }
  catch (e) { ok = false; console.log(k, "ERREUR", e.message); }
}
process.exit(ok ? 0 : 1);
