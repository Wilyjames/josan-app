// ============================================================
//  LAUF 4 · GARDIEN ⑤ (LESER-DES-PLANS.jsonl) — presence_genehmigt_pruefen
//  N'A AUCUN GARDIEN : CE BANC EN EST UN, SELON LE MODÈLE DE K14
//  (src/__tests__/lauf4/befunde-07-morgenfenster-der-woche.test.js).
//
//  LA MÉCANIQUE (supabase/migrations/20260717000004_triggers_planung.sql,
//  fonction presence_genehmigt_pruefen, AFTER INSERT/UPDATE sur `presence`
//  quand new.status passe à 'genehmigt') : elle cherche les Zuweisungen
//  VERTES du même homme dont la Schicht tombe dans l'absence —
//    select … from zuweisungen zw join schichten s …
//    where zw.mitarbeiter_id = new.mitarbeiter_id
//      and s.datum between new.von and new.bis and zw.ist_gruen
//  et les bascule en 'pendeln' avec un planungs_fall. `new.von`/`new.bis`
//  sont des dates saisies par la Verwaltung (jamais décalées) ; seul
//  `s.datum` (schichten.datum) peut l'être (défaut mesuré en production du
//  10 au 12.10.2026, lot K14).
//
//  CE QUE CE BANC PROUVE, DÉRIVÉ DE LA SOURCE, PAS DE LA PROSE DE LA CARTE.
//  Si `s.datum` stocke la VEILLE du jour réel (le défaut mesuré), la
//  fenêtre `between new.von and new.bis` filtre alors, EN JOURS RÉELS, non
//  pas [von, bis] mais [von+1, bis+1] : le jour réel `von` (premier jour de
//  l'absence) est RATÉ (la Zuweisung reste 'bestaetigt', l'homme paraît
//  disponible le jour même où il est en congé approuvé), et le jour réel
//  `bis+1` (LENDEMAIN de la fin de l'absence, où l'homme travaille
//  normalement) est CAPTÉ À TORT (basculé 'pendeln' sans raison). Ce banc
//  mesure ces deux bords exactement ; il ne reprend pas mot pour mot la
//  phrase de LESER-DES-PLANS.jsonl si le calcul la contredit — il nomme ce
//  qu'il mesure.
//
//  CE QUE CE BANC NE JUGE PAS À L'AVEUGLE. Il lit la forme VRAIE de la
//  jointure dans la source ; si elle change, la première clause fait
//  tomber le banc plutôt que de mesurer en silence un code qu'il ne
//  reconnaît plus.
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
  const i = MIGRATION_SRC.indexOf("create or replace function public.presence_genehmigt_pruefen");
  const j = MIGRATION_SRC.indexOf("drop trigger if exists trg_60_presence_konflikt", i);
  return MIGRATION_SRC.slice(i, j > i ? j : undefined);
})();
const GESTALT = /s\.datum\s+between\s+new\.von\s+and\s+new\.bis/.test(DEFINITION) ? "between_colonne" : "inconnu";

/** Pose une Baustelle + Mitarbeiter + Schicht (datum donné) + Zuweisung VERTE
 *  (bestaetigt, bestaetigte_version = version du Schicht). */
let compteur = 0;
async function poseZuweisungVerte(datum) {
  compteur += 1;
  const baustelleId = (await eins(
    "insert into public.baustellen (name) values ($1) returning id", [`Gardien5 Baustelle ${compteur}`])).id;
  const maId = (await eins(
    "insert into public.mitarbeiter (name) values ($1) returning id", [`Gardien Cinq ${compteur}`])).id;
  const schichtId = (await eins(
    "insert into public.schichten (baustelle_id, datum) values ($1, $2) returning id", [baustelleId, datum])).id;
  const zId = (await eins(
    "insert into public.zuweisungen (schicht_id, mitarbeiter_id, status, bestaetigte_version) values ($1, $2, 'bestaetigt', 1) returning id",
    [schichtId, maId])).id;
  const z = await eins("select ist_gruen from public.zuweisungen where id = $1", [zId]);
  expect(z.ist_gruen, "la Zuweisung posée doit être verte pour que ce banc mesure le bon mécanisme").toBe(true);
  return { maId, schichtId, zId };
}
const statutDe = async (zId) => (await eins("select status from public.zuweisungen where id = $1", [zId])).status;
const genehmigeAbsence = (maId, von, bis) => q(
  "insert into public.presence (mitarbeiter_id, typ, von, bis, status) values ($1, 'urlaub', $2, $3, 'genehmigt') returning id",
  [maId, von, bis]);

describe("LAUF 4 · gardien ⑤ · presence_genehmigt_pruefen (colonne, pas tag+wochentag)", () => {
  it("forme connue : la fenêtre compare s.datum à between new.von and new.bis", () => {
    expect(GESTALT, `forme non reconnue :\n${DEFINITION.slice(0, 500)}`).toBe("between_colonne");
  });

  it("colonne JUSTE : une absence du 23.11 bascule la Zuweisung verte du 23.11 en 'pendeln'", async () => {
    const { zId } = await poseZuweisungVerte("2026-11-23");
    await genehmigeAbsence((await eins("select mitarbeiter_id from public.zuweisungen where id = $1", [zId])).mitarbeiter_id,
      "2026-11-23", "2026-11-23");
    expect(await statutDe(zId)).toBe("pendeln");
  });

  it("colonne DÉCALÉE : le VRAI premier jour de l'absence est RATÉ (la Zuweisung reste bestätigt)", async () => {
    // Le vrai jour est le 23.11 ; la colonne (défaut mesuré) stocke la veille.
    const { maId, zId } = await poseZuweisungVerte("2026-11-22");
    await genehmigeAbsence(maId, "2026-11-23", "2026-11-23");
    expect(await statutDe(zId),
      "le défaut : s.datum (22.11) n'est pas dans [23.11,23.11], l'homme paraît disponible le jour de son congé approuvé").toBe("bestaetigt");
  });

  it("colonne DÉCALÉE : le lendemain de la fin de l'absence (jour normalement travaillé) est CAPTÉ À TORT", async () => {
    // Le vrai jour est le 24.11 (lendemain de la fin de l'absence le 23.11),
    // mais sa colonne (défaut) stocke la veille, 23.11 — DANS la fenêtre.
    const { maId, zId } = await poseZuweisungVerte("2026-11-23");
    await genehmigeAbsence(maId, "2026-11-22", "2026-11-23");
    expect(await statutDe(zId),
      "le défaut : s.datum (23.11, en réalité le 24.11) tombe dans [22.11,23.11], l'homme est basculé pendeln un jour où il travaille normalement").toBe("pendeln");
  });
});
