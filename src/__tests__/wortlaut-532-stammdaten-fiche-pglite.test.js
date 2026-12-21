// ============================================================
//  WORTLAUT 532, DOMAINE 3 — LA FICHE D'UN SALARIÉ DANS SA LIGNE, SOUS UN
//  VRAI POSTGRES (PGlite, toutes les migrations, décor de db-test.mjs).
//
//   ① la fiche écrite revient telle quelle (ficheAusZeile) ;
//   ② deux personnes sur DEUX salariés différents passent toutes les deux ;
//   ③ le MÊME salarié changé depuis la lecture : refus nommé, rien d'écrit,
//     même pour les autres fiches du geste ;
//   ④ une ligne existante sans version lue est refusée (pas d'écriture à l'aveugle) ;
//   ⑤ le départ éteint la ligne, il ne la supprime pas ;
//   ⑥ droit : le Teamleiter écrit (décision du 10.10), l'Einsatzleiter non ;
//   ⑦ la reprise réécrite sur les deux aides rend le même compte rendu.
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
  // plus dans le claim. Un jeton FRAIS dit ce que dit le profil : on aligne donc
  // profiles.rolle sur le rôle joué (les salariés gardent leur rôle).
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

import { ficheAusZeile } from "../data/repositories/stammdatenTabellen.js";

const VERW = "00000000-0000-4000-8000-0000000005c1";
const schreiben = (liste, rolle = "verwaltung") => als(rolle, VERW, async () =>
  (await eins("select public.stammdaten_fiche_schreiben($1::jsonb) as r", [JSON.stringify(liste)])).r);
const zeile = (ref) => eins("select * from public.mitarbeiter where source_key = $1", [ref]);
const version = async (ref) => Number((await zeile(ref)).fiche_version);
const ANNA = { id: "sd-anna", name: "Anna Muster", tel: "0170 1", funktionen: ["150 SA"], aktiv: true,
  personalnr: "P-1", steuerklasse: "1", urlaubTage: 30, eigenesFeld: { x: 1 } };
const BERND = { id: "sd-bernd", name: "Bernd Muster", funktionen: ["100 SI"] };

describe("532 domaine 3 · la fiche dans sa ligne", () => {
  beforeAll(async () => {
    await db.exec(`insert into auth.users (id, email) values ('${VERW}', 'verw532@test');
      insert into public.profiles (id, email, role) values ('${VERW}', 'verw532@test', 'dispo');`);
  });

  it("① une fiche neuve s'écrit et revient telle quelle", async () => {
    const r = await schreiben([{ fiche: ANNA, version: null }, { fiche: BERND, version: null }]);
    expect(r.ok).toBe(true);
    expect(r.fichen.map((f) => f.ref)).toEqual(["sd-anna", "sd-bernd"]);
    expect(JSON.parse(JSON.stringify(ficheAusZeile(await zeile("sd-anna"))))).toEqual(ANNA);
    expect((await zeile("sd-anna")).quelle).toBe("app");
  });

  it("② deux personnes sur deux salariés différents passent toutes les deux", async () => {
    const va = await version("sd-anna"); const vb = await version("sd-bernd");
    await schreiben([{ fiche: { ...ANNA, tel: "0170 2" }, version: va }]);
    await schreiben([{ fiche: { ...BERND, tel: "0171 9" }, version: vb }], "teamleiter");
    expect((await zeile("sd-anna")).tel).toBe("0170 2");
    expect((await zeile("sd-bernd")).tel).toBe("0171 9");
  });

  it("③ le même salarié changé depuis la lecture : refus nommé, rien d'écrit du geste", async () => {
    const alt = await version("sd-anna"); const vb = await version("sd-bernd");
    await schreiben([{ fiche: { ...ANNA, tel: "0170 3" }, version: alt }]);
    const e = await fehler(schreiben([{ fiche: { ...BERND, tel: "0171 0" }, version: vb },
      { fiche: { ...ANNA, tel: "0170 4" }, version: alt }]));
    expect(e).toMatch(/fiche_geaendert/);
    expect((await zeile("sd-anna")).tel, "l'écriture de l'autre tient").toBe("0170 3");
    expect((await zeile("sd-bernd")).tel, "la fiche voisine du geste refusé n'est pas écrite").toBe("0171 9");
  });

  it("④ une ligne existante ne s'écrit pas sans sa version lue", async () => {
    expect(await fehler(schreiben([{ fiche: { ...ANNA, tel: "x" }, version: null }]))).toMatch(/fiche_geaendert/);
  });

  it("toute mise à jour de la ligne monte la version, quel que soit l'écrivain", async () => {
    const v = await version("sd-bernd");
    await q("update public.mitarbeiter set tel = 'direkt' where source_key = 'sd-bernd'");
    expect(await version("sd-bernd")).toBe(v + 1);
  });

  it("⑤ le départ éteint la ligne, il ne la supprime pas", async () => {
    await schreiben([{ ref: "sd-bernd", austritt: { name: "Bernd Muster", datum: "2026-10-09" }, version: await version("sd-bernd") }]);
    const z = await zeile("sd-bernd");
    expect(z.aktiv).toBe(false);
    expect((await eins("select austritt::text as d from public.mitarbeiter where source_key = 'sd-bernd'")).d).toBe("2026-10-09");
  });

  it("⑥ droit : l'Einsatzleiter n'écrit pas une fiche", async () => {
    const e = await fehler(schreiben([{ fiche: { id: "sd-x", name: "X" }, version: null }], "einsatzleiter"));
    expect(e).toMatch(/Keine Berechtigung/);
    expect(await zeile("sd-x")).toBeUndefined();
  });

  it("⑧ relevé du 10.10 : un compte connecté ne lit pas la PIN ni la version en direct (droits de colonne)", async () => {
    expect(await fehler(als("verwaltung", VERW, () => q("select fiche_version from public.mitarbeiter limit 1"))))
      .toMatch(/permission denied/i);
    expect(await fehler(als("verwaltung", VERW, () => q("select pin from public.mitarbeiter limit 1"))))
      .toMatch(/permission denied/i);
  });

  it("⑨ la fiche entière se lit par stammdaten_fichen_lesen, pour qui peut l'écrire", async () => {
    const r = (await als("verwaltung", VERW, () => eins("select public.stammdaten_fichen_lesen($1::text[]) as r", [["sd-anna"]]))).r;
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ source_key: "sd-anna", personalnr: "P-1" });
    expect(typeof r[0].fiche_version).toBe("number");
    expect(JSON.parse(JSON.stringify(ficheAusZeile(r[0])))).toMatchObject({ id: "sd-anna", personalnr: "P-1", urlaubTage: 30 });
    expect(await fehler(als("einsatzleiter", VERW, () => q("select public.stammdaten_fichen_lesen(null)"))))
      .toMatch(/Keine Berechtigung/);
  });

  it("⑦ la reprise sur les deux aides : même compte rendu, la ligne suit le bloc", async () => {
    await q(`insert into public.app_state (key, value) values ('app:stammdaten', $1)
             on conflict (key) do update set value = excluded.value`,
      [JSON.stringify({ mitarbeiter: [{ ...ANNA, tel: "aus dem Blob" }, { id: "sd-neu", name: "Neu Muster" }],
        austritte: { "sd-alt": { name: "Alt Muster", datum: "2026-01-31" } } })]);
    const r = await eins("select * from public.uebernahme_stammdaten()");
    expect(r).toMatchObject({ tabelle: "mitarbeiter", eingefuegt: 1, aktualisiert: 1, ausgetreten: 1 });
    expect((await zeile("sd-anna")).tel).toBe("aus dem Blob");
    expect((await zeile("sd-alt")).aktiv).toBe(false);
  });
});

// ------------------------------------------------------------
//  LES STUNDENLÖHNE (migration 20261010150000) — l'étape d'après les fiches.
// ------------------------------------------------------------
describe("532 · les Stundenlöhne dans leurs lignes", () => {
  const LOHN = "00000000-0000-4000-8000-0000000005d1";
  const lohnSchreiben = (liste, rolle = "lohn") => als(rolle, LOHN, async () =>
    (await eins("select public.lohnsatz_schreiben($1::jsonb) as r", [JSON.stringify(liste)])).r);
  const satzVon = async (key) => (await eins("select satz::float8 as s from public.lohn_stundensaetze where source_key = $1", [key]))?.s ?? null;
  const zusatzVon = async (key) => (await eins("select zusatz::float8 as s from public.lohn_funktionszusaetze where source_key = $1", [key]))?.s ?? null;
  const BLOC = { loehne: { "sd-anna": { std: 15.5, zusaetze: { 150: 1.25 }, "100": 18 }, "sd-text": { std: "kein Satz" } },
    funktionsZusaetze: { 150: 2, 200: "x" }, zuschlaege: { regeln: [] } };

  beforeAll(async () => {
    await db.exec(`insert into auth.users (id, email) values ('${LOHN}', 'lohn532@test');
      insert into public.profiles (id, email, role) values ('${LOHN}', 'lohn532@test', 'dispo');`);
    await q(`insert into public.app_state (key, value) values ('state:lohnsaetze', $1)
             on conflict (key) do update set value = excluded.value`, [JSON.stringify(BLOC)]);
  });

  it("la reprise pose chaque taux NOMBRE du bloc, la même clé que le client ; une chaîne reste au bloc", async () => {
    const r = await q("select * from public.lohnsaetze_uebernehmen()");
    expect(r).toEqual([{ tabelle: "lohn_stundensaetze", gesetzt: 3, entfernt: 0 }, { tabelle: "lohn_funktionszusaetze", gesetzt: 1, entfernt: 0 }]);
    expect(await satzVon("state:lohnsaetze|loehne|sd-anna|grundlohn")).toBe(15.5);
    expect(await satzVon("state:lohnsaetze|loehne|sd-anna|eigener_zusatz|150")).toBe(1.25);
    expect(await satzVon("state:lohnsaetze|loehne|sd-anna|funktionssatz|100")).toBe(18);
    expect(await satzVon("state:lohnsaetze|loehne|sd-text|grundlohn")).toBeNull();
    expect(await zusatzVon("state:lohnsaetze|funktionsZusaetze|150")).toBe(2);
  });

  it("rejouée : un taux changé est mis à jour, un taux effacé du bloc est retiré, le reste ne bouge pas", async () => {
    await q("update public.app_state set value = $1 where key = 'state:lohnsaetze'",
      [JSON.stringify({ ...BLOC, loehne: { "sd-anna": { std: 16, "100": 18 } } })]);
    const r = await q("select * from public.lohnsaetze_uebernehmen()");
    expect(r[0]).toEqual({ tabelle: "lohn_stundensaetze", gesetzt: 1, entfernt: 1 });
    expect(await satzVon("state:lohnsaetze|loehne|sd-anna|grundlohn")).toBe(16);
    expect(await satzVon("state:lohnsaetze|loehne|sd-anna|eigener_zusatz|150")).toBeNull();
  });

  it("l'écriture d'un geste : sur la valeur lue ; un taux qui a bougé refuse tout le geste", async () => {
    await lohnSchreiben([{ ref: "sd-anna", art: "grundlohn", funktion: null, satz: 16.5, alt: 16 }]);
    expect(await satzVon("state:lohnsaetze|loehne|sd-anna|grundlohn")).toBe(16.5);
    const e = await fehler(lohnSchreiben([
      { ref: "sd-bernd", art: "grundlohn", funktion: null, satz: 14, alt: null },
      { ref: "sd-anna", art: "grundlohn", funktion: null, satz: 17, alt: 16 }]));
    expect(e).toMatch(/satz_geaendert/);
    expect(await satzVon("state:lohnsaetze|loehne|sd-bernd|grundlohn"), "rien du geste refusé").toBeNull();
  });

  it("un taux effacé (satz null) retire sa ligne ; un Funktionszusatz s'écrit pareil", async () => {
    await lohnSchreiben([{ ref: "sd-anna", art: "funktionssatz", funktion: "100", satz: null, alt: 18 },
      { zusatz_funktion: "150", zusatz: 2.5, alt: 2 }]);
    expect(await satzVon("state:lohnsaetze|loehne|sd-anna|funktionssatz|100")).toBeNull();
    expect(await zusatzVon("state:lohnsaetze|funktionsZusaetze|150")).toBe(2.5);
  });

  it("droit : la Verwaltung et le QM ne règlent pas un taux", async () => {
    expect(await fehler(lohnSchreiben([{ ref: "sd-anna", art: "grundlohn", satz: 1, alt: 16.5 }], "verwaltung"))).toMatch(/Keine Berechtigung/);
    expect(await fehler(lohnSchreiben([{ ref: "sd-anna", art: "grundlohn", satz: 1, alt: 16.5 }], "qualitaetsmanagement"))).toMatch(/Keine Berechtigung/);
  });
});

// ============================================================
//  21.10.2026 · LE CPU DE LA PRODUCTION (migration 20261021225500).
//
//  Une collision levée en 40001 faisait tourner PostgREST 14 à l'infini :
//  40001 est serialization_failure, il rejoue la transaction tant qu'elle
//  échoue, et une vraie collision échoue toujours. ~870 transactions
//  annulées par seconde, jour et nuit, du 14.10 au 21.10. Le refus garde
//  son nom et son détail ; seul son code devient PT409 (HTTP 409, pas de
//  rejeu). Ces essais sont ROUGES sans la migration 20261021225500.
// ============================================================
describe("CPU 21.10 · une collision ne lève plus 40001", () => {
  const CHRIS = { id: "sd-chris-cpu", name: "Chris Muster", funktionen: ["100 SI"] };
  const codeVon = async (p) => { try { await p; return null; } catch (e) {
    return { code: e.code, message: String(e.message || e), detail: e.detail ?? null }; } };

  it("⑩ la fiche écrite sur une version périmée : PT409, avec son nom et sa clé", async () => {
    await schreiben([{ fiche: CHRIS, version: null }]);          // la ligne naît
    const e = await codeVon(schreiben([{ fiche: { ...CHRIS, tel: "0172 1" }, version: null }]));
    expect(e, "la collision est refusée").not.toBeNull();
    expect(e.code, "40001 ferait tourner PostgREST 14 sans fin").toBe("PT409");
    expect(e.message).toMatch(/fiche_geaendert/);
    expect(e.detail, "le client lit la clé dans le détail").toBe("sd-chris-cpu");
  });

  it("⑪ plus une seule fonction de la maison ne lève 40001, et les deux écrivains portent PT409", async () => {
    const reste = await q("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace "
      + "where n.nspname = 'public' and p.prosrc ~ '40001'");
    expect(reste.map((r) => r.proname)).toEqual([]);
    const pt = await q("select p.proname, (select count(*) from regexp_matches(p.prosrc, 'PT409', 'g'))::int as n "
      + "from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' "
      + "and p.proname in ('stammdaten_fiche_schreiben', 'lohnsatz_schreiben') order by 1");
    expect(pt).toEqual([{ proname: "lohnsatz_schreiben", n: 2 }, { proname: "stammdaten_fiche_schreiben", n: 1 }]);
  });
});
