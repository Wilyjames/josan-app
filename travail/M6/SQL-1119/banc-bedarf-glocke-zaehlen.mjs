import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
const sql = readFileSync(process.argv[2], "utf8");
const db = new PGlite();
await db.exec(`
create table profiles (id uuid primary key, role text, drole text, droles text[], aktiv boolean default true, rolle text);
create table role_permissions (rolle text, permission text);
create function rollen_von(p uuid) returns text[] language sql as $$ select case when p.role='mitarbeiter' then array['mitarbeiter'] else array[p.rolle] end from profiles p where p.id=$1 $$;
create function hat_recht_fuer(p_uid uuid, p_recht text) returns boolean language sql as $$
  select exists (select 1 from role_permissions rp where rp.permission=p_recht and rp.rolle = any(coalesce(rollen_von(p_uid),'{}'))) $$;
create function glocke_empfaenger(p_an text) returns setof uuid language sql as $$
  select p.id from profiles p where p.aktiv and (coalesce(p.role,'')<>'mitarbeiter' and (p.drole=substr(p_an,7) or p.drole='master')) $$;
create table notifications (id serial, empfaenger_id uuid, typ text, quelle_id text, absender_id uuid, gelesen_am timestamptz, zurueckgezogen_am timestamptz, created_at timestamptz default now());
create table mitarbeiter (id uuid primary key, source_key text);
create table schichten (id serial primary key, baustelle_id int, datum date);
create table schicht_zeilen (id serial, schicht_id int, gemeldet_kv_id text, abgerechnet_kv_id text, gemeldet_name text, abgerechnet_name text, mit_auto boolean);
create type fahrzeug_status as enum ('verfuegbar','werkstatt','stillgelegt');
create table fahrzeuge (id uuid primary key, status fahrzeug_status default 'verfuegbar', tuev_bis date, aktueller_mitarbeiter_id uuid);
create table fahrzeug_zuordnungen (fahrzeug_id uuid, mitarbeiter_id uuid, von timestamptz, bis timestamptz);
`);
// comptes inventés
const U = (n) => `00000000-0000-0000-0000-00000000000${n}`;
await db.exec(`
insert into profiles values ('${U(1)}','disposition','fuhrpark','{}',true,'fuhrpark'),
 ('${U(2)}','disposition','chefin','{}',true,'chefin'),
 ('${U(3)}','disposition','master','{}',true,'admin'),
 ('${U(4)}','disposition','plan','{}',true,'plan'),
 ('${U(5)}','mitarbeiter',null,'{}',true,'mitarbeiter');
insert into role_permissions values ('fuhrpark','fuhrpark.select'),('fuhrpark','fuhrpark.write'),('admin','fuhrpark.select'),('admin','fuhrpark.voll_lesen'),('plan','fuhrpark.select'),('chefin','lohn.select');
`);
// plan : demain (Berlin) et sa semaine
const r = await db.query(`select ((now() at time zone 'Europe/Berlin')::date + 1) as d, ((now() at time zone 'Europe/Berlin')::date + 1 - (extract(isodow from (now() at time zone 'Europe/Berlin')::date + 1)::int - 1)) as m`);
const m = r.rows[0].m; const iso = (x)=> new Date(x).toISOString().slice(0,10);
const plus = (n)=>{const d=new Date(m); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10);} ;
const M = { a: U(7).replace(/7$/,'a'), b: U(7).replace(/7$/,'b'), c: U(7).replace(/7$/,'c') };
await db.exec(`insert into mitarbeiter values ('${M.a}','k-001'),('${M.b}','k-002'),('${M.c}','k-003');
insert into fahrzeuge values ('${U(8)}','verfuegbar','2030-01-01',null),('${U(9)}','werkstatt','2030-01-01',null);
-- k-001 : véhicule OK toute la semaine 1 → besoin couvert
insert into fahrzeug_zuordnungen values ('${U(8)}','${M.a}','${plus(-30)}T08:00:00Z',null);
-- k-002 : véhicule à l'atelier → ouvert
insert into fahrzeug_zuordnungen values ('${U(9)}','${M.b}','${plus(-30)}T08:00:00Z',null);
-- k-003 : aucun véhicule → ouvert
insert into schichten (baustelle_id, datum) values (1,'${plus(0)}'),(1,'${plus(1)}'),(2,'${plus(8)}'),(3,'${plus(20)}');
insert into schicht_zeilen (schicht_id,gemeldet_kv_id,gemeldet_name,mit_auto) values
 (1,'k-001','A',true),(2,'k-001','A',true),(1,'k-002','B',true),(1,'k-003','C',false),(3,'k-003','C',true),(4,'k-001','A',true),(2,null,null,true);
-- abgerechnet prime : la ligne gemeldet k-002 / abgerechnet k-003 compte pour k-003
insert into schicht_zeilen (schicht_id,gemeldet_kv_id,gemeldet_name,abgerechnet_kv_id,abgerechnet_name,mit_auto) values (2,'k-002','B','k-003','C',true);
insert into notifications (empfaenger_id,typ,quelle_id,absender_id,gelesen_am,zurueckgezogen_am,created_at) values
 ('${U(1)}','fz_bedarf','fz-bedarf:${plus(0)}:k-002:x:dispo:fuhrpark','${U(4)}',null,null,now()),
 ('${U(3)}','fz_bedarf','fz-bedarf:${plus(0)}:k-002:x:dispo:fuhrpark','${U(1)}',now(),null,now()-interval '2 days'),
 ('${U(1)}','fz_bedarf','fz-bedarf:${plus(-7)}:k-009:x:dispo:fuhrpark','${U(1)}',null,now(),now()-interval '9 days'),
 ('${U(1)}','autre','x','${U(1)}',null,null,now());
`);
const res = await db.exec(sql);
const out = res.filter(x=>x.rows && x.rows.length).map(x=>x.rows);
const N=(v)=>typeof v==="bigint"?Number(v):v;
const attendu = [[0,0,"lignes_total",3],[0,0,"ouvertes",2],[0,0,"ouvertes_non_lues",1],[0,0,"ids_ouverts",1],[0,0,"comptes_emetteurs",2],[0,0,"ouvertes_creees_aujourdhui",1],
 [2,0,"besoins_total",4],[2,0,"besoins_ouverts_min",3],[2,0,"besoins_semaine_1",3],[2,0,"besoins_semaine_2",1],[2,0,"comptes_dispo_fuhrpark",2],[2,0,"comptes_dispo_chefin",2],
 [3,0,"comptes_emetteurs_possibles",2],[4,0,"ouvertes_par_emetteur_non_autorise",1]];
let ko=0; for (const [i,j,k,v] of attendu){const g=N(out[i][j][k]); const ok=g===v; if(!ok) ko++; console.log((ok?"OK ":"KO ")+k+" = "+g+" (attendu "+v+")");}
if (ko) { console.log(ko+" KO"); process.exitCode=1; } else console.log("banc vert : "+attendu.length+"/"+attendu.length);
// lecture seule : une écriture doit être refusée dans la même forme de transaction
try { await db.exec("begin transaction read only; insert into notifications(typ) values ('x'); rollback;"); console.log("ECRITURE PASSEE (KO)"); }
catch (e) { console.log("écriture refusée en read only : OK"); await db.exec("rollback"); }
