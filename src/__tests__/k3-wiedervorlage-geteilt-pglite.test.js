// ============================================================
//  K3/wiedervorlage-geteilt — DER GETEILTE REPORT, SOUS UN VRAI POSTGRES
//  (PGlite, toutes les migrations, décor de db-test.mjs).
//
//   ① un rôle autorisé (schreiben.dateien) écrit et lit ;
//   ② un rôle non autorisé est refusé en écriture (et ne lit rien) ;
//   ③ DELETE est refusé, et la migration n'en contient aucun ;
//   ④ un report posé sur l'appareil A est lu par l'appareil B ;
//   ⑤ lever = mise à jour de l'état ; la migration se rejoue.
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
const SEED = path.join(ROOT, "supabase", "seed.sql");
const DATEI = "20261106150000_datencenter_zurueckstellungen.sql";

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
const GERAET_A = "00000000-0000-4000-8000-00000000f3a1";
const GERAET_B = "00000000-0000-4000-8000-00000000f3a2";
const OHNE = "00000000-0000-4000-8000-00000000f3a3";
const MA = "00000000-0000-4000-8000-00000000f3a4";

async function als(rolle, sub, fn) {
  await db.query("update public.profiles set rolle = $1::public.rolle where id = $2 and role <> 'mitarbeiter'", [rolle, sub]);
  const claims = JSON.stringify({ sub, user_role: rolle, role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [sub]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
    await db.query("select set_config('request.jwt.claim.sub', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };

const ID = "ohne_zeiger:dr:q:ohne-1";
const setzen = (id = ID, bis = "2026-12-01") => eins(
  `insert into public.datencenter_zurueckstellungen (anomalie_id, bis, fakt) values ($1, $2::date, '["x"]')
   on conflict (anomalie_id) do update set bis = excluded.bis, fakt = excluded.fakt, zustand = 'aktiv' returning *`, [id, bis]);

let nichtBerechtigt = "administrator";   // ni schreiben.dateien ni ansicht.datencenter
let nurAnsicht = null;                    // ansicht.datencenter sans schreiben.dateien (ex. QM)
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
  await db.exec(`
    insert into auth.users (id, email) values ('${GERAET_A}', 'a@test'), ('${GERAET_B}', 'b@test'), ('${OHNE}', 'o@test'), ('${MA}', 'ma@test');
    insert into public.profiles (id, email, role) values ('${GERAET_A}', 'a@test', 'dispo'), ('${GERAET_B}', 'b@test', 'dispo'),
      ('${OHNE}', 'o@test', 'dispo'), ('${MA}', 'ma@test', 'mitarbeiter');
  `);
  // un rôle v2 qui existe mais ne tient PAS schreiben.dateien (mesuré, pas supposé)
  const ohne = (p) => `not exists (select 1 from public.role_permissions rp where rp.permission = '${p}' and rp.rolle::text = e.enumlabel)`;
  const mit = (p) => `exists (select 1 from public.role_permissions rp where rp.permission = '${p}' and rp.rolle::text = e.enumlabel)`;
  const waehle = async (cond) => (await q(`select e.enumlabel as rolle from pg_enum e join pg_type t on t.oid = e.enumtypid
    where t.typname = 'rolle' and ${cond} order by e.enumsortorder`))[0]?.rolle || null;
  nichtBerechtigt = await waehle(`${ohne("schreiben.dateien")} and ${ohne("ansicht.datencenter")}`);
  nurAnsicht = await waehle(`${ohne("schreiben.dateien")} and ${mit("ansicht.datencenter")}`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("la migration", () => {
  it("existe sous le numéro réservé, sans aucun DELETE ni politique DELETE", () => {
    const sql = fs.readFileSync(path.join(MIG, DATEI), "utf8");
    const code = sql.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\b/i);
    expect(code).toMatch(/enable row level security/i);
    expect(code).toMatch(/if not exists/i);
  });
  it("se rejoue sans erreur", async () => {
    const sql = ohneSupabaseExtension(fs.readFileSync(path.join(MIG, DATEI), "utf8"));
    await db.exec(sql); await db.exec(sql);
  });
  it("RLS est active et il n'y a pas de politique DELETE", async () => {
    expect((await eins("select relrowsecurity as r from pg_class where oid = 'public.datencenter_zurueckstellungen'::regclass")).r).toBe(true);
    const cmds = (await q("select cmd from pg_policies where tablename = 'datencenter_zurueckstellungen'")).map((x) => x.cmd).sort();
    expect(cmds).toEqual(["INSERT", "SELECT", "UPDATE"]);
  });
  // MS5 (relecture K3-t3) : une fonction SECURITY DEFINER sans search_path fixé
  // résout ses noms dans le search_path de l'APPELANT (détournable par un
  // schéma placé devant). Lu dans le catalogue du serveur, pas dans le fichier.
  it("la fonction SECURITY DEFINER du trigger fixe son search_path (public, pg_temp)", async () => {
    const f = await eins(`select p.prosecdef as definer, p.proconfig as conf from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = 'datencenter_zurueckstellung_stempel'`);
    expect(f.definer).toBe(true);
    expect(f.conf || []).toContain("search_path=public, pg_temp");
  });
});

describe("droits : schreiben.dateien", () => {
  it("① un rôle autorisé écrit et lit ; l'auteur est posé par le serveur", async () => {
    const z = await als("verwaltung", GERAET_A, () => setzen());
    expect(z.zustand).toBe("aktiv");
    expect(z.von).toBe(GERAET_A);
    const lu = await als("verwaltung", GERAET_A, () => q("select * from public.datencenter_zurueckstellungen"));
    expect(lu.map((x) => x.anomalie_id)).toEqual([ID]);
  });
  it("② non autorisé ne lit pas : un rôle sans le droit est refusé en écriture et ne lit rien", async () => {
    expect(nichtBerechtigt, "un rôle sans schreiben.dateien doit exister dans l'énum").toBeTruthy();
    const e = await als(nichtBerechtigt, OHNE, () => fehler(setzen("autre:1")));
    expect(e).toMatch(/row-level security/i);
    expect(await als(nichtBerechtigt, OHNE, () => q("select * from public.datencenter_zurueckstellungen"))).toHaveLength(0);
    // changer la ligne d'un autre : 0 ligne touchée
    const n = await als(nichtBerechtigt, OHNE, () => q("update public.datencenter_zurueckstellungen set zustand = 'gehoben' returning 1"));
    expect(n).toHaveLength(0);
  });
  it("②ter un rôle qui voit la page sans droit d'écriture lit (droit de la vue) mais n'écrit pas", async () => {
    expect(nurAnsicht, "un rôle ansicht.datencenter sans schreiben.dateien doit exister").toBeTruthy();
    expect((await als(nurAnsicht, OHNE, () => q("select 1 from public.datencenter_zurueckstellungen"))).length).toBeGreaterThan(0);
    expect(await als(nurAnsicht, OHNE, () => fehler(setzen("autre:3")))).toMatch(/row-level security/i);
  });
  it("② bis : la session Mitarbeiter est refusée aussi", async () => {
    expect(await als("mitarbeiter", MA, () => fehler(setzen("autre:2")))).toMatch(/row-level security/i);
  });
  it("③ DELETE est refusé (même pour le rôle autorisé) ; la ligne reste", async () => {
    const e = await als("verwaltung", GERAET_A, () => fehler(db.query("delete from public.datencenter_zurueckstellungen")));
    expect(e).toMatch(/permission denied|row-level security/i);
    expect(await q("select 1 from public.datencenter_zurueckstellungen where anomalie_id = $1", [ID])).toHaveLength(1);
  });
  it("④ un report posé sur l'appareil A est lu par l'appareil B", async () => {
    await als("verwaltung", GERAET_A, () => setzen("ohne_zeiger:dr:q:ohne-2", "2026-12-24"));
    const lu = await als("verwaltung", GERAET_B, () => q(
      "select anomalie_id, bis::text as bis, fakt, von from public.datencenter_zurueckstellungen where zustand = 'aktiv' order by 1"));
    const z = lu.find((x) => x.anomalie_id === "ohne_zeiger:dr:q:ohne-2");
    expect(z).toMatchObject({ bis: "2026-12-24", fakt: '["x"]', von: GERAET_A });
  });
  it("⑤ lever = mise à jour de l'état, par l'appareil B ; la ligne reste", async () => {
    const n = await als("verwaltung", GERAET_B, () => q(
      "update public.datencenter_zurueckstellungen set zustand = 'gehoben' where anomalie_id = $1 returning von", [ID]));
    expect(n).toEqual([{ von: GERAET_B }]);
    const rest = await als("verwaltung", GERAET_A, () => q("select zustand from public.datencenter_zurueckstellungen where anomalie_id = $1", [ID]));
    expect(rest).toEqual([{ zustand: "gehoben" }]);
    expect(await als("verwaltung", GERAET_A, () => fehler(db.query(
      "update public.datencenter_zurueckstellungen set zustand = 'weg' where anomalie_id = $1", [ID])))).toMatch(/check|violates/i);
  });
});
