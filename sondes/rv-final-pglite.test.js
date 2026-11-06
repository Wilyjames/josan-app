// ============================================================
//  06.11.2026 · DISPO-TEAM — DIE GRUPPE « Dispo » UNTER EINEM ECHTEN POSTGRES
//  (PGlite) : alle Migrationen des Depots, mit 20261106150100_dispoteam_gruppe.sql.
//  Mitglied liest und schreibt ; Mitarbeiter, deaktiviertes Konto und Testkonto
//  nichts ; kein DELETE ; der Absender kommt aus auth.uid() ; Push an alle außer
//  dem Autor, « Dispo · <Vorname> », nicht an Stumme ; Vermerke und Reaktionen.
//  Rot ohne die Migration. Alle Namen und Adressen ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const DIESE = "20261106150100_dispoteam_gruppe.sql";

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
const MAIL = "00000000-0000-4000-8000-0000000000a1", FUNK = "00000000-0000-4000-8000-0000000000a2";
const ALT = "00000000-0000-4000-8000-0000000000f4", TEST = "00000000-0000-4000-8000-0000000000f5", NEU = "00000000-0000-4000-8000-0000000000f6";
const alsNutzer = async (sub, f) => { await als(sub); await db.exec("set role authenticated"); try { return await f(); } finally { await db.exec("reset role"); await alsServer(); } };
const lesen = () => un("select public.dispo_gruppe_lesen() as r").then((x) => x.r);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  expect(dateien).toContain(DIESE);
  for (const f of dateien) {
    try { await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(MIG, f), "utf8"))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec(`
    insert into auth.users (id, email) values ('${TOM}', 'tom.leiter@example.test'), ('${EVA}', 'eva.einsatz@example.test'),
      ('${MAX}', 'max.ma@example.test'), ('${ALT}', 'alt.weg@example.test'), ('${TEST}', 'p-rolle-x@josan-test.invalid'), ('${NEU}', 'nina.neu@example.test');
    insert into public.profiles (id, email, role, drole, droles, aktiv, name) values
      ('${TOM}', 'tom.leiter@example.test', 'disposition', 'teamleiter', '{}', true, 'Tom Leiter'),
      ('${EVA}', 'eva.einsatz@example.test', 'disposition', 'einsatzleiter', '{}', true, 'Eva Einsatz'),
      ('${ALT}', 'alt.weg@example.test', 'disposition', 'verwaltung', '{}', false, 'Alt Weg'),
      ('${TEST}', 'p-rolle-x@josan-test.invalid', 'disposition', 'lohn', '{}', true, 'Probe');
    insert into public.profiles (id, email, role, aktiv) values ('${MAX}', 'max.ma@example.test', 'mitarbeiter', true);
    insert into auth.users (id, email) values ('${MAIL}', 'eva.x@example.test'), ('${FUNK}', 'dispo@example.test');
    insert into public.profiles (id, email, role, drole, droles, aktiv, name) values ('${MAIL}', 'eva.x@example.test', 'disposition', 'einsatzleiter', '{}', true, 'eva.x@example.test'), ('${FUNK}', 'dispo@example.test', 'disposition', 'einsatzleiter', '{}', true, null);
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const L = (...a) => console.log("RV|", ...a.map((x) => typeof x === "string" ? x : JSON.stringify(x)));
const versuch = async (f) => { try { return { ok: await f() }; } catch (e) { return { err: String(e.message || e).split("\n")[0] }; } };
const MIGS = ["20261106140000_dispoteam_erinnerung_sichtbar_ab.sql", "20261106140100_dispoteam_konten_aktiv.sql", "20261106150050_dispoteam_status_setzen.sql", "20261106150100_dispoteam_gruppe.sql"];

describe("RV final", () => {
  it("R1 rejeu x2 des 4 migrations", async () => {
    await alsNutzer(TOM, () => q("select public.dispo_gruppe_senden('r1', '{\"text\":\"a\"}'::jsonb)"));
    const avant = await q("select id from public.dispo_gruppe_nachrichten order by 1");
    for (let i = 0; i < 2; i++) for (const m of MIGS) { const r = await versuch(() => db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(MIG, m), "utf8")))); L("rejeu", i, m, r.err || "ok"); expect(r.err).toBeUndefined(); }
    expect(await q("select id from public.dispo_gruppe_nachrichten order by 1")).toEqual(avant);
  });
  it("R2 SECURITY DEFINER sans search_path", async () => {
    const r = await q("select proname, prosecdef, proconfig from pg_proc where pronamespace='public'::regnamespace and (proname like 'dispo_%' or proname in ('ist_testkonto','notifications_sichtbar_ab_aus_daten'))");
    L("procs", r.map((x) => [x.proname, x.prosecdef, x.proconfig]));
    expect(r.filter((x) => x.prosecdef && !(x.proconfig || []).some((c) => c.startsWith("search_path")))).toEqual([]);
  });
  it("R3 titre du push : nom = e-mail, nom vide (adresse de fonction)", async () => {
    for (const wer of [MAIL, FUNK]) {
      const r = await versuch(() => alsNutzer(wer, () => q("select public.dispo_gruppe_senden($1, '{\"text\":\"x\"}'::jsonb)", ["r3-" + wer.slice(-2)])));
      L("senden", wer, r.err || "ok");
    }
    const t = await q("select quelle_id, titel from public.notifications where quelle_id like 'dg:r3-%' order by 1");
    L("titres", [...new Set(t.map((x) => x.titel))]);
    const lu = await alsNutzer(TOM, lesen);
    L("mitglieder", lu.mitglieder);
  });
  it("R4 art : variantes", async () => {
    for (const inh of [{ art: "Aufgabe" }, { art: " aufgabe" }, { art: null, aufgabe: { titel: "x" } }, { art: "nachricht", typ: "aufgabe", frist: "2026-11-07" }, { art: ["aufgabe"] }, { art: "nachricht", sichtbarAb: "2027-01-01T00:00:00Z" }, { art: "audio" }]) {
      const r = await versuch(() => alsNutzer(EVA, () => q("select public.dispo_gruppe_senden($1, $2::jsonb)", ["r4-" + Math.random().toString(36).slice(2, 8), JSON.stringify({ text: "x", ...inh })])));
      L("art", inh, r.err || "accepté");
    }
  });
  it("R5 MA / test / inactif : tables, RPC, mitglied, status", async () => {
    for (const wer of [MAX, TEST, ALT]) {
      for (const sql of ["select count(*) from public.dispo_gruppe_nachrichten", "select count(*) from public.dispo_gruppe_vermerke", "select public.dispo_gruppe_mitglied('" + TOM + "')",
        "select public.dispo_gruppe_vermerken(array['r1'], true)", "select public.dispo_gruppe_reagieren('r1','👍')", "select public.dispo_gruppe_stumm_setzen(true)", "select public.dispo_gruppe_zurueckziehen('r1')",
        "select public.dispo_status_setzen('hack')", "select count(*) from public.dispo_team_konten()", "select count(*) from public.notifications where quelle_id like 'dg:%'"]) {
        const r = await versuch(() => alsNutzer(wer, () => q(sql)));
        L(wer.slice(-2), sql.slice(0, 60), r.err || r.ok);
      }
    }
  });
  it("R6 un Dispo écrit state:dispoprofiles en direct (statut d'autrui)", async () => {
    await alsNutzer(TOM, () => q("select public.dispo_status_setzen('Im Termin', '📅', null)"));
    const avant = await un("select value from public.app_state where key='state:dispoprofiles'");
    L("profiles après rpc", avant.value);
    const v = JSON.parse(avant.value); v["tom.leiter@example.test"].status = { text: "FAUX par Eva", emoji: "" };
    for (const wer of [EVA, MAX]) {
      const r = await versuch(() => alsNutzer(wer, () => q("update public.app_state set value = $1 where key='state:dispoprofiles' returning key", [JSON.stringify(v)])));
      L("update direct", wer.slice(-2), r.err || r.ok);
      const r2 = await versuch(() => alsNutzer(wer, () => q("select key from public.app_state where key in ('state:dispoprofiles','state:dispomsgs')")));
      L("lecture app_state", wer.slice(-2), r2.err || r2.ok);
    }
    L("profiles fin", (await un("select value from public.app_state where key='state:dispoprofiles'")).value);
    const t = await versuch(() => alsNutzer(EVA, () => q("select public.dispo_status_setzen($1)", ["x".repeat(500)])));
    L("500 car", t.err || t.ok);
  });
  it("R7 réactions / ids / taille", async () => {
    for (const [s, p] of [["select public.dispo_gruppe_reagieren('inexistant','👍')", []], ["select public.dispo_gruppe_reagieren('r1',$1)", ["x".repeat(17)]], ["select public.dispo_gruppe_senden($1,'{\"text\":\"x\"}'::jsonb)", ["i".repeat(81)]], ["select public.dispo_gruppe_senden('big',$1::jsonb)", [JSON.stringify({ text: "y".repeat(40000) })]], ["select public.dispo_gruppe_senden('big2',$1::jsonb)", [JSON.stringify({ art: "audio", audio: { data: "data:audio/webm;base64," + Buffer.alloc(30000, 7).toString("base64") } })]]]) {
      const r = await versuch(() => alsNutzer(EVA, () => q(s, p)));
      L("r7", s.slice(0, 50), r.err || "ok");
    }
  });
  it("R9 lisibilité KV et canal pour test/MA", async () => {
    for (const wer of [TOM, MAX, TEST, ALT]) {
      const r = await versuch(() => alsNutzer(wer, () => q("select public.app_state_lesbar('state:dispomsgs') as m, public.app_state_lesbar('state:dispoprofiles') as p, public.dispo_praesenz_kanal_darf() as k, public.app_state_schreibbar('state:dispomsgs') as w, public.app_state_schreibbar('state:dispoprofiles') as wp")));
      L("r9", wer.slice(-2), r.err || r.ok);
    }
  });
  it("R8 MJ3 trigger : un MA programme sichtbarAb", async () => {
    const r = await versuch(() => q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, daten, quelle_id, absender_id) values ($1::uuid,'konto:'||$1::text,'dispo_nachricht','wichtig','t','x',$2::jsonb,'r8-ma',$3::uuid) returning sichtbar_ab", [TOM, JSON.stringify({ sichtbarAb: "2030-01-01T00:00:00Z" }), MAX]));
    const r2 = await versuch(() => q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, daten, quelle_id, absender_id) values ($1::uuid,'konto:'||$1::text,'dispo_nachricht','wichtig','t','x',$2::jsonb,'r8-tom',$3::uuid) returning sichtbar_ab", [EVA, JSON.stringify({ sichtbarAb: "2030-01-01T00:00:00Z" }), TOM]));
    L("r8", r.err || r.ok, r2.err || r2.ok);
  });
});
