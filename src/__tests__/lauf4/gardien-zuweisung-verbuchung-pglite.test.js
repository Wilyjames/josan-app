// ============================================================
//  LAUF 4 · GARDIEN ⑥ (LESER-DES-PLANS.jsonl) — zuweisung_verbuchung N'A
//  AUCUN GARDIEN : CE BANC EN EST UN, SELON LE MODÈLE DE K14
//  (src/__tests__/lauf4/befunde-07-morgenfenster-der-woche.test.js).
//
//  LA MÉCANIQUE (supabase/migrations/20260717000004_triggers_planung.sql,
//  fonction zuweisung_verbuchung, BEFORE INSERT/UPDATE/DELETE sur
//  `zuweisungen`) : quand une Zuweisung devient VERTE (bestätigt, bonne
//  version, Schicht qui compte), elle écrit `new.verbucht_tag := s.datum`
//  (l.313) et comptabilise les minutes dans `agg_ma_stunden` SOUS CE JOUR —
//  l'agrégat par mois de paie se lit ensuite par le mois de `verbucht_tag`.
//
//  LE DÉFAUT, DÉRIVÉ DE LA SOURCE. `s.datum` est la seule date de ce
//  calcul ; si elle stocke la veille du jour réel (défaut mesuré en
//  production du 10 au 12.10.2026, lot K14), les heures sont comptées un
//  jour trop tôt. LA OÙ ÇA COMPTE VRAIMENT : au bord d'un mois, un Schicht
//  réellement du 1er décembre, mais dont la colonne dit le 30 novembre,
//  verse ses heures dans le mois de NOVEMBRE — un total mensuel de paie
//  change sans qu'aucune saisie n'ait changé.
//
//  CE QUE CE BANC NE JUGE PAS À L'AVEUGLE. Il lit la forme VRAIE de
//  l'affectation dans la source ; si elle change (par exemple vers une
//  date recalculée), la première clause fait tomber le banc plutôt que de
//  mesurer en silence un code qu'il ne reconnaît plus.
//
//  PGlite en mémoire, toutes les migrations, même décor que K14. Joué seul.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const SEED = path.join(ROOT, "supabase", "seed.sql");
const TRIGGER_MIGRATION = "20260717000004_triggers_planung.sql";

const DECOR = `
  create schema if not exists extensions;
  create extension if not exists pgcrypto schema extensions;
  create schema if not exists vault;
  create table vault.secrets (id uuid primary key default gen_random_uuid(), name text unique,
    description text, secret text not null, created_at timestamptz default now());
  create view vault.decrypted_secrets as select id, name, description, secret as decrypted_secret from vault.secrets;
  create function vault.create_secret(new_secret text, new_name text default null,
    new_description text default '', new_key_id uuid default null) returns uuid language sql as $$
    insert into vault.secrets (name, description, secret) values (new_name, new_description, new_secret) returning id $$;
  create schema if not exists cron;
  create table cron.job (jobid bigserial primary key, jobname text unique, schedule text, command text, active boolean default true);
  create table cron.job_run_details (runid bigserial primary key, end_time timestamptz);
  create function cron.schedule(job_name text, schedule text, command text) returns bigint language sql as $$
    insert into cron.job (jobname, schedule, command) values (job_name, schedule, command)
    on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command
    returning jobid $$;
  create schema if not exists net;
  create table net.aufrufe (id bigserial primary key, url text, body jsonb, headers jsonb, timeout int);
  create table net._http_response (id bigint primary key, status_code int, timed_out boolean, error_msg text);
  create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}',
    headers jsonb default '{}', timeout_milliseconds int default 5000) returns bigint language sql as $$
    insert into net.aufrufe (url, body, headers, timeout) values (url, body, headers, timeout_milliseconds) returning id $$;
  create schema if not exists supabase_migrations;
  create table supabase_migrations.schema_migrations (version text primary key, statements text[], name text);
`;
const ohneSupabaseExtension = (sql) =>
  sql.replace(/^create extension if not exists pg_(cron|net)\b[^;]*;$/gim, "-- (banc) extension retiree");
const VORHER = { "20260912160000_ln_und_rechnungen_prozesstabellen.sql": "20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql" };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
// PLAN_TAG (13.10) : « 450 » ne se recopie plus en littéral — la vraie
// fonction SQL qui pose la Pausenregel (netto_minuten, même migration) est
// appelée ici, jamais réécrite en arithmétique à côté.
const nettoAttendu = async (von, bis) => (await eins("select public.netto_minuten($1,$2) as n", [von, bis])).n;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  for (const f of dateien) {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await db.exec("set timezone to 'UTC'");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const MIGRATION_SRC = fs.readFileSync(path.join(MIG, TRIGGER_MIGRATION), "utf8");
const DEFINITION = (() => {
  const i = MIGRATION_SRC.indexOf("create or replace function public.zuweisung_verbuchung");
  const j = MIGRATION_SRC.indexOf("drop trigger if exists trg_20_verbuchung", i);
  return MIGRATION_SRC.slice(i, j > i ? j : undefined);
})();
const GESTALT = /new\.verbucht_tag\s*:=\s*s\.datum/.test(DEFINITION) ? "colonne_directe" : "inconnu";

let compteur = 0;
async function poseSchichtEtZuweisung(datum, { von = "07:00", bis = "15:00" } = {}) {
  compteur += 1;
  const baustelleId = (await eins(
    "insert into public.baustellen (name) values ($1) returning id", [`Gardien6 Baustelle ${compteur}`])).id;
  const maId = (await eins(
    "insert into public.mitarbeiter (name) values ($1) returning id", [`Gardien Six ${compteur}`])).id;
  const schichtId = (await eins(
    "insert into public.schichten (baustelle_id, datum, von, bis) values ($1, $2, $3, $4) returning id",
    [baustelleId, datum, von, bis])).id;
  const zId = (await eins(
    "insert into public.zuweisungen (schicht_id, mitarbeiter_id, status, bestaetigte_version) values ($1, $2, 'bestaetigt', 1) returning id",
    [schichtId, maId])).id;
  return { maId, schichtId, zId };
}

describe("LAUF 4 · gardien ⑥ · zuweisung_verbuchung (verbucht_tag = s.datum, pas une date recalculée)", () => {
  it("forme connue : verbucht_tag reçoit directement s.datum", () => {
    expect(GESTALT, `forme non reconnue :\n${DEFINITION.slice(0, 500)}`).toBe("colonne_directe");
  });

  it("colonne JUSTE : verbucht_tag et l'agrégat portent le vrai jour (23.11)", async () => {
    const { maId, zId } = await poseSchichtEtZuweisung("2026-11-23");
    const z = await eins("select verbucht_tag::text as t, verbucht_min as m from public.zuweisungen where id = $1", [zId]);
    expect(z.t).toBe("2026-11-23");
    expect(z.m).toBe(await nettoAttendu("07:00", "15:00"));
    const agg = await eins("select tag::text as tag, netto_min from public.agg_ma_stunden where mitarbeiter_id = $1", [maId]);
    expect(agg.tag).toBe("2026-11-23");
  });

  it("colonne DÉCALÉE au bord d'un mois : un Schicht du 1er décembre verse ses heures en NOVEMBRE", async () => {
    // Le vrai jour est le 2026-12-01 ; la colonne (défaut mesuré) stocke la
    // veille, 2026-11-30 — un autre MOIS, pas seulement un autre jour.
    const { maId, zId } = await poseSchichtEtZuweisung("2026-11-30");
    const z = await eins("select verbucht_tag::text as t from public.zuweisungen where id = $1", [zId]);
    expect(z.t).toBe("2026-11-30");
    const agg = await eins("select tag::text as tag, netto_min from public.agg_ma_stunden where mitarbeiter_id = $1", [maId]);
    expect(agg.netto_min, "les minutes sont bien comptées, mais au mauvais mois").toBe(await nettoAttendu("07:00", "15:00"));
    expect(agg.tag.slice(0, 7), "le défaut nommé par LESER-DES-PLANS.jsonl : un total mensuel change sans saisie").toBe("2026-11");
    expect(agg.tag.slice(0, 7)).not.toBe("2026-12");
  });

  it("le retrait (DELETE) utilise verbucht_tag mémorisé, pas s.datum relu : le retrait reste cohérent avec ce qui a été compté", async () => {
    const { maId, zId } = await poseSchichtEtZuweisung("2026-11-30");
    const avant = await eins("select netto_min from public.agg_ma_stunden where mitarbeiter_id = $1", [maId]);
    expect(avant.netto_min).toBe(await nettoAttendu("07:00", "15:00"));
    await q("delete from public.zuweisungen where id = $1", [zId]);
    const apres = await eins("select netto_min from public.agg_ma_stunden where mitarbeiter_id = $1", [maId]);
    expect(apres.netto_min, "le retrait annule exactement ce qui avait été compté, sous le même jour (juste ou décalé)").toBe(0);
  });
});
