// ============================================================
//  06.11.2026 · DISPO-TEAM — LE STATUT, CÔTÉ SERVEUR (relecture P4, M4), sous
//  un vrai Postgres (PGlite), toutes les migrations du dépôt.
//  dispo_status_setzen : moi oui ; l'entrée d'un autre jamais ; MA non ; test
//  non ; désactivé non ; 80 caractères ; rien d'autre de l'entrée ne bouge.
//  Rouge sans la migration 20261106150050. Noms et adresses INVENTÉS.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const DIESE = "20261106150050_dispoteam_status_setzen.sql";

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
const un = async (sql, p) => (await q(sql, p))[0];
const als = async (sub) => db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
const alsServer = async () => db.query("select set_config('request.jwt.claims', '', false)");
const TOM = "00000000-0000-4000-8000-0000000000f1", EVA = "00000000-0000-4000-8000-0000000000f2", MAX = "00000000-0000-4000-8000-0000000000f3";
const ALT = "00000000-0000-4000-8000-0000000000f4", TEST = "00000000-0000-4000-8000-0000000000f5";
const alsNutzer = async (sub, f) => { await als(sub); await db.exec("set role authenticated"); try { return await f(); } finally { await db.exec("reset role"); await alsServer(); } };

const annuaire = async () => JSON.parse((await un("select value from public.app_state where key = 'state:dispoprofiles'")).value);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  expect(dateien).toContain(DIESE);
  for (const f of dateien) {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec(`
    insert into auth.users (id, email) values ('${TOM}', 'tom.leiter@example.test'), ('${EVA}', 'eva.einsatz@example.test'),
      ('${MAX}', 'max.ma@example.test'), ('${ALT}', 'alt.weg@example.test'), ('${TEST}', 'p-rolle-x@josan-test.invalid');
    insert into public.profiles (id, email, role, drole, droles, aktiv, name) values
      ('${TOM}', 'tom.leiter@example.test', 'disposition', 'teamleiter', '{}', true, 'Tom Leiter'),
      ('${EVA}', 'eva.einsatz@example.test', 'disposition', 'einsatzleiter', '{}', true, 'Eva Einsatz'),
      ('${ALT}', 'alt.weg@example.test', 'disposition', 'verwaltung', '{}', false, 'Alt Weg'),
      ('${TEST}', 'p-rolle-x@josan-test.invalid', 'disposition', 'lohn', '{}', true, 'Probe');
    insert into public.profiles (id, email, role, aktiv) values ('${MAX}', 'max.ma@example.test', 'mitarbeiter', true);
  `);
  // Eva a déjà un statut et un téléphone : rien de cela ne doit bouger quand Tom écrit le sien.
  const a = await annuaire();
  a["eva.einsatz@example.test"] = { ...a["eva.einsatz@example.test"], tel: "0000", status: { text: "Pause", emoji: "☕", bis: null } };
  await db.query("update public.app_state set value = $1 where key = 'state:dispoprofiles'", [JSON.stringify(a)]);
}, 240000);
afterAll(async () => { if (db) await db.close(); });

describe("dispo_status_setzen (M4)", () => {
  it("moi : seulement MON entrée, statut tronqué à 80, le reste intact ; version + 1", async () => {
    const vor = await annuaire();
    const v0 = (await un("select version from public.app_state where key = 'state:dispoprofiles'")).version;
    const lang = "x".repeat(120);
    await alsNutzer(TOM, () => q("select public.dispo_status_setzen($1, '🏗️', null)", [lang]));
    const nach = await annuaire();
    expect(nach["tom.leiter@example.test"].status).toEqual({ text: "x".repeat(80), emoji: "🏗️", bis: null });
    expect(nach["eva.einsatz@example.test"]).toEqual(vor["eva.einsatz@example.test"]);
    const ohne = (o) => { const r = { ...o }; delete r.status; return r; };
    expect(ohne(nach["tom.leiter@example.test"])).toEqual(ohne(vor["tom.leiter@example.test"]));
    expect(Object.keys(nach).sort()).toEqual(Object.keys(vor).sort());
    expect((await un("select version from public.app_state where key = 'state:dispoprofiles'")).version).toBe(v0 + 1);
  });
  it("texte vide : le statut est retiré, et seulement le mien", async () => {
    await alsNutzer(TOM, () => q("select public.dispo_status_setzen('')"));
    const a = await annuaire();
    expect(a["tom.leiter@example.test"].status).toBeUndefined();
    expect(a["eva.einsatz@example.test"].status.text).toBe("Pause");
    await alsNutzer(TOM, () => q("select public.dispo_status_setzen('', '🎉')"));
    expect((await annuaire())["tom.leiter@example.test"].status, "emoji seul : gardé").toEqual({ text: "", emoji: "🎉", bis: null });
  });
  it("l'autre non : aucun paramètre ne désigne une autre entrée ; MA, test, désactivé : refus", async () => {
    const vor = await annuaire();
    for (const wer of [MAX, TEST, ALT]) {
      await expect(alsNutzer(wer, () => q("select public.dispo_status_setzen('Hack')")), wer).rejects.toThrow(/Nur ein aktives Konto/);
    }
    await expect(q("select public.dispo_status_setzen('Hack')"), "sans session").rejects.toThrow(/Nur ein aktives Konto/);
    expect(await annuaire()).toEqual(vor);
  });
  it("anon ne peut pas l'appeler ; la fonction est SECURITY DEFINER avec search_path vide", async () => {
    const f = await un(`select p.prosecdef, p.proconfig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = 'dispo_status_setzen'`);
    expect(f.prosecdef).toBe(true);
    expect(f.proconfig).toEqual(['search_path=""']);
    expect((await un("select has_function_privilege('anon', 'public.dispo_status_setzen(text, text, timestamptz)', 'execute') as d")).d).toBe(false);
  });
});
