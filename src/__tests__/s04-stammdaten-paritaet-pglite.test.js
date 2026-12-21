// ============================================================
//  26.10.2026 · Audit W2, S04 — LES DEUX RÈGLES DU PERSONNEL SOUS UN VRAI
//  POSTGRES (PGlite, toutes les migrations, décor du banc Wortlaut 532).
//
//   ① une fiche posée par le SQL (`sd_fiche_ablegen`) se relit, par la règle
//     du CLIENT, comme la fiche du bloc : le bilan S04 n'y voit aucun écart ;
//   ② un départ : `getragene_felder` = name, datum, … des deux côtés
//     (`sd_austritt_ablegen` ↔ `austrittZeileBauen`), à l'identique ;
//   ③ ÉPINGLÉ, NON CORRIGÉ : un nom fait d'espaces, le SQL le prend (le
//     client l'écarte) ; un id nombre, le SQL refuse le geste entier
//     (« Fiche ohne id »). Aligner le SQL = une migration : décision du Inhaber.
//  Rien ne touche une base réelle : PGlite en mémoire.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { austrittZeileBauen } from "../data/repositories/stammdatenTabellen.js";
import { stammdatenParitaet, nameZeilenfaehig, idZeilenfaehig } from "../data/stammdatenParitaet.js";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const SEED = path.join(ROOT, "supabase", "seed.sql");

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
// L'ordre réel de la production (scripts/db-test.mjs, même raison écrite là-bas).
const VORHER = { "20260912160000_ln_und_rechnungen_prozesstabellen.sql": "20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql" };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const PLANER = "00000000-0000-4000-8000-0000000005a1";
const MA = "00000000-0000-4000-8000-0000000005a2";

/** Joue `fn` sous un compte connecté portant le rôle donné, puis rend la main. */
async function als(rolle, sub, fn) {
  // A03 (26.10.2026) : le serveur lit les rôles dans profiles (aktuelle_rollen),
  // plus dans le claim — même alignement que le banc Wortlaut 532 dont ce décor vient.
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
    insert into auth.users (id, email) values ('${PLANER}', 'planer532@test'), ('${MA}', 'ma532@test');
    insert into public.profiles (id, email, role) values ('${PLANER}', 'planer532@test', 'dispo'), ('${MA}', 'ma532@test', 'mitarbeiter');
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const VERW = "00000000-0000-4000-8000-0000000005d1";
const ablegen = async (f) => (await eins("select public.sd_fiche_ablegen($1::jsonb, 'migration') as id", [JSON.stringify(f)])).id;
const zeile = (ref) => eins("select * from public.mitarbeiter where source_key = $1", [ref]);

describe("S04 · bloc et lignes, la règle du client contre celle du SQL", () => {
  beforeAll(async () => {
    await db.exec(`insert into auth.users (id, email) values ('${VERW}', 'verw-s04@test');
      insert into public.profiles (id, email, role, rolle) values ('${VERW}', 'verw-s04@test', 'dispo', 'verwaltung');`);   // A03 : les rôles se lisent dans profiles
  });

  it("① la fiche posée par le SQL se relit comme le bloc la porte (aucun écart au bilan)", async () => {
    const fichen = [
      { id: "s04-anna", name: "Anna S04", tel: "0170 1", funktionen: ["150 SA"], aktiv: true, eintritt: "2024-02-29",
        personalnr: "P-4", urlaubTage: 28, steuerklasse: 3, eigenesFeld: { x: [1, 2] } },
      { id: "s04-bernd", name: "Bernd S04" },
    ];
    for (const f of fichen) expect(await ablegen(f)).toBeTruthy();
    // Les lignes en JSON, comme l'API et `stammdaten_fichen_lesen` les rendent
    // (un `date` y est un jour nu ; le pilote PGlite, lui, rendrait un Date).
    const zeilen = (await q("select to_jsonb(m) as z from public.mitarbeiter m where source_key like 's04-%'")).map((r) => r.z);
    const b = stammdatenParitaet({ sd: { mitarbeiter: fichen }, zeilen });
    expect(b.anzahl).toMatchObject({ fiche_ohne_zeile: 0, fiche_abweichend: 0, fiche_aktiv_zeile_inaktiv: 0 });
    // `steuerklasse: 3` (un nombre) ne va pas en colonne texte : il voyage dans `weitere`.
    expect((await zeile("s04-anna")).steuerklasse).toBeNull();
  });

  it("② un départ : getragene_felder nomme `datum`, des deux côtés à l'identique", async () => {
    const eintrag = { name: "Rita S04", datum: "2026-03-31", personalnr: "P-9", grund: "Rente" };
    await eins("select public.sd_austritt_ablegen('s04-rita', $1::jsonb)", [JSON.stringify(eintrag)]);
    const z = await zeile("s04-rita");
    const c = austrittZeileBauen("s04-rita", eintrag);
    expect([...z.getragene_felder]).toEqual(c.getragene_felder);
    expect(c.getragene_felder).toEqual(["name", "datum", "personalnr"]);
    expect(z.aktiv).toBe(false);
    expect(z.weitere).toEqual(c.weitere);
  });

  it("③ 20261026231000 : le SQL suit la règle du client — un nom d'espaces n'est pas un nom, un id nombre est un id", async () => {
    expect(await ablegen({ id: "s04-leer", name: "   " }), "le nom rogné est vide : pas de ligne").toBeNull();
    expect(await zeile("s04-leer")).toBeFalsy();
    expect(nameZeilenfaehig("   ", "sql")).toBe(nameZeilenfaehig("   ", "client"));
    expect(await ablegen({ id: 4711, name: "Zahl" }), "l'id nombre entre, écrit en texte").toBeTruthy();
    expect((await zeile("4711")).name).toBe("Zahl");
    expect(idZeilenfaehig(4711, "sql")).toBe(idZeilenfaehig(4711, "client"));
    const r = await als("verwaltung", VERW, () =>
      eins("select public.stammdaten_fiche_schreiben($1::jsonb) as r", [JSON.stringify([{ fiche: { id: 4712, name: "Zahl 2" }, version: null }])]));
    expect(r.r.fichen[0].ref).toBe("4712");
    // ce qui n'est ni chaîne ni nombre reste refusé, des deux côtés de la règle SQL
    expect(await ablegen({ id: { x: 1 }, name: "Objet" })).toBeNull();
    const e = await fehler(als("verwaltung", VERW, () =>
      eins("select public.stammdaten_fiche_schreiben($1::jsonb) as r", [JSON.stringify([{ fiche: { id: true, name: "Bool" }, version: null }])])));
    expect(e).toMatch(/Fiche ohne id/);
  });
});
