// ============================================================
//  sante-prod S4 · BANC .rouge (A.q-waechter, 11.11.2026) — LE JOUR DU SERVEUR EST CELUI DE BERLIN.
//  Suite de la décision n°32 (dokumente_ablauf_pruefen → migration 20261111301000 du lot H) : le RESTE
//  des fonctions du schéma public qui lisent `current_date`. La session du cron et de PostgREST est en UTC :
//  de 00:00 à 01:00 à Berlin (02:00 l'été), `current_date` est encore la veille.
//
//  ROUGE VOULU tant que la migration neuve n'existe pas. Ce fichier n'est PAS ramassé par la suite
//  (extension .rouge.mjs) : il se joue par
//    BANC_ROUGES=1 npx vitest run --config src/__tests__/sante-prod/horloge/vitest.horloge.config.mjs \
//      --project baenke src/__tests__/sante-prod/s4-jour-de-berlin-sql-pglite.rouge.mjs
//  Quand la migration est posée dans le dépôt : le renommer `…-pglite.test.js` (sans .rouge), vert.
//
//  L'heure est TENUE (PGlite lit l'horloge du banc) : 00:30 à Berlin l'hiver, 01:30 l'été.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const MIG = path.join(process.cwd(), "supabase", "migrations");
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
const un = async (sql, p) => (await db.query(sql, p)).rows[0];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  for (const f of dateien) {
    try { await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(MIG, f), "utf8"))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec("set timezone to 'UTC'");   //  la session du cron et de PostgREST
}, 600000);
afterAll(async () => { if (db) await db.close(); });

const INSTANTS = [
  ["hiver, 00:30 à Berlin (23:30 UTC la veille)", "2026-11-20T23:30:00.000Z", "2026-11-21"],
  ["été, 01:30 à Berlin (23:30 UTC la veille)", "2027-06-14T23:30:00.000Z", "2027-06-15"],
  ["nuit du passage à l'heure d'été, 00:30 à Berlin", "2027-03-27T23:30:00.000Z", "2027-03-28"],
  ["nuit du retour à l'heure d'hiver, 00:30 à Berlin", "2026-10-24T22:30:00.000Z", "2026-10-25"],
];

describe("S4 · le jour compté par le serveur est celui de Berlin (suite de la décision n°32)", () => {
  for (const [nom, instant, berlin] of INSTANTS) {
    it(`dokument_status_wert : une pièce échue HIER à Berlin est « abgelaufen » — ${nom}`, async () => {
      vi.useFakeTimers({ now: new Date(instant), toFake: ["Date"] });
      try {
        expect((await un("select (now() at time zone 'Europe/Berlin')::date::text d")).d).toBe(berlin);
        //  hier à Berlin = le jour UTC de la session : `p_ablauf - current_date` vaut 0 au lieu de -1
        const hier = (await un("select ($1::date - 1)::text d", [berlin])).d;
        expect((await un("select public.dokument_status_wert($1::date, '{30,7}'::int[]) s", [hier])).s).toBe("abgelaufen");
        //  et une pièce qui expire AUJOURD'HUI à Berlin court encore
        expect((await un("select public.dokument_status_wert($1::date, '{30,7}'::int[]) s", [berlin])).s).toBe("laeuft_ab");
      } finally { vi.useRealTimers(); }
    }, 120000);
  }

  it("aucune fonction du schéma public ne compte par `current_date` (jour de la session, UTC)", async () => {
    const { rows } = await db.query(`
      select p.oid::regprocedure::text f
        from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public' and p.prosrc ~* '\\mcurrent_date\\M'
         and regexp_replace(p.prosrc, '--[^\\n]*', '', 'g') ~* '\\mcurrent_date\\M'
       order by 1`);
    expect(rows.map((r) => r.f), "chacune doit lire (now() at time zone 'Europe/Berlin')::date").toEqual([]);
  }, 120000);
});
