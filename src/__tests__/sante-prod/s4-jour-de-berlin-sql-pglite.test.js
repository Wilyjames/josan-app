// ============================================================
//  sante-prod S4 · BANC (A.q-waechter, 11.11.2026) — LE JOUR DU SERVEUR EST CELUI DE BERLIN (F-S4).
//  Suite de la décision n°32 (dokumente_ablauf_pruefen → migration 20261111301000 du lot H) : le RESTE
//  des fonctions du schéma public qui lisent `current_date`. La session du cron et de PostgREST est en UTC :
//  de 00:00 à 01:00 à Berlin (02:00 l'été), `current_date` est encore la veille.
//
//  Correction : migration 20261111400100_a_q_waechter_berliner_tag.sql, derrière l'interrupteur
//  app_config.read_from["berliner_tag"] (fiche docs/schalter/berliner-tag.md). AUS (absent) = comportement
//  d'aujourd'hui (on le prouve) ; "ein" = jour de Berlin. Sans la migration : rouge (c'était le .rouge).
//
//  L'heure est TENUE (PGlite lit l'horloge du banc) : 00:30 à Berlin l'hiver, 01:30 l'été.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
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
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec("set timezone to 'UTC'");   //  la session du cron et de PostgREST
}, 600000);
afterAll(async () => { if (db) await db.close(); });

const EIN = "update public.app_config set value = coalesce(value, '{}'::jsonb) || '{\"berliner_tag\": \"ein\"}'::jsonb where key = 'read_from'";
const AUS = "update public.app_config set value = value - 'berliner_tag' where key = 'read_from'";
const schalter = async (an) => {
  await db.exec("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await db.exec(an ? EIN : AUS);
};
const LH = fs.existsSync(path.join(MIG, "20261111301000_sante_prod_ablauf_berliner_tag.sql"));
//  les droits d'aujourd'hui (train 30), qui ne bougent pas
const ACL = {"app_state_ma_nahe_sicht(text)":"postgres=X/postgres","app_state_ma_nahe_wochen(text)":"postgres=X/postgres","d5_schreib_zeile_gleich(text,text,text,text)":"postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres","dokument_status_wert(date,integer[])":"postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres","dokument_typ_gedeckt(uuid,uuid)":"postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres","kosten_zuordnung_verbuchung()":"postgres=X/postgres,service_role=X/postgres","kvs_verwaltung(text,text,bigint,text)":"postgres=X/postgres","kvs_verwaltung_paritaet()":"postgres=X/postgres","push_erreichbarkeit()":"postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres","rechnung_zuordnung_erloes()":"postgres=X/postgres,service_role=X/postgres","team_schulung_zuweisen(text,uuid,text,date,text)":"postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres","uebernahme_verwaltung()":"postgres=X/postgres,service_role=X/postgres"};

const INSTANTS = [
  ["hiver, 00:30 à Berlin (23:30 UTC la veille)", "2026-11-20T23:30:00.000Z", "2026-11-21"],
  ["été, 01:30 à Berlin (23:30 UTC la veille)", "2027-06-14T23:30:00.000Z", "2027-06-15"],
  ["nuit du passage à l'heure d'été, 00:30 à Berlin", "2027-03-27T23:30:00.000Z", "2027-03-28"],
  ["nuit du retour à l'heure d'hiver, 00:30 à Berlin", "2026-10-24T22:30:00.000Z", "2026-10-25"],
];
const statut = async (d) => (await un("select public.dokument_status_wert($1::date, '{30,7}'::int[]) s", [d])).s;
const hier = async (d) => (await un("select ($1::date - 1)::text d", [d])).d;

describe("S4 · le jour compté par le serveur est celui de Berlin (F-S4, interrupteur berliner_tag)", () => {
  for (const [nom, instant, berlin] of INSTANTS) {
    it(`EIN — dokument_status_wert : une pièce échue HIER à Berlin est « abgelaufen » — ${nom}`, async () => {
      vi.useFakeTimers({ now: new Date(instant), toFake: ["Date"] });
      try {
        await schalter(true);
        expect((await un("select (now() at time zone 'Europe/Berlin')::date::text d")).d).toBe(berlin);
        expect((await un("select public.server_heute()::text d")).d).toBe(berlin);
        expect(await statut(await hier(berlin))).toBe("abgelaufen");
        //  et une pièce qui expire AUJOURD'HUI à Berlin court encore
        expect(await statut(berlin)).toBe("laeuft_ab");
      } finally { await schalter(false); vi.useRealTimers(); }
    }, 120000);

    it(`AUS (absent) — comportement d'aujourd'hui : le jour de la session (UTC) — ${nom}`, async () => {
      vi.useFakeTimers({ now: new Date(instant), toFake: ["Date"] });
      try {
        await schalter(false);
        const utc = (await un("select current_date::text d")).d;
        expect(utc).toBe(await hier(berlin));
        expect((await un("select public.server_heute()::text d")).d).toBe(utc);
        expect(await statut(utc)).toBe("laeuft_ab");   //  la faute d'aujourd'hui, tenue tant que AUS
      } finally { vi.useRealTimers(); }
    }, 120000);
  }

  it("à midi, AUS et EIN donnent le même jour", async () => {
    vi.useFakeTimers({ now: new Date("2026-11-20T11:00:00.000Z"), toFake: ["Date"] });
    try {
      await schalter(false); const a = (await un("select public.server_heute()::text d")).d;
      await schalter(true);  const e = (await un("select public.server_heute()::text d")).d;
      expect([a, e]).toEqual(["2026-11-20", "2026-11-20"]);
    } finally { await schalter(false); vi.useRealTimers(); }
  }, 120000);

  it("aucune fonction du schéma public ne compte par `current_date`, hors server_heute() (et 301000 du lot H)", async () => {
    const { rows } = await db.query(`
      select p.oid::regprocedure::text f
        from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public' and p.prosrc ~* '\\mcurrent_date\\M'
         and regexp_replace(p.prosrc, '--[^\\n]*', '', 'g') ~* '\\mcurrent_date\\M'
       order by 1`);
    expect(rows.map((r) => r.f), "chacune doit lire public.server_heute()")
      .toEqual(LH ? ["server_heute()"] : ["dokumente_ablauf_pruefen()", "server_heute()"]);
  }, 120000);

  it("mêmes droits qu'avant sur les 12 fonctions ; server_heute : ni anon ni public", async () => {
    const { rows } = await db.query(`
      select p.oid::regprocedure::text f, array_to_string(p.proacl, ',') acl
        from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public' and p.oid::regprocedure::text = any($1::text[])`, [Object.keys(ACL)]);
    expect(Object.fromEntries(rows.map((r) => [r.f, r.acl]))).toEqual(ACL);
    const s = await un("select array_to_string(p.proacl, ',') acl from pg_proc p where p.oid = 'public.server_heute()'::regprocedure");
    expect(s.acl).not.toMatch(/(^|,)(anon)?=/);
    expect(s.acl).toMatch(/authenticated=X/);
  }, 120000);
});
