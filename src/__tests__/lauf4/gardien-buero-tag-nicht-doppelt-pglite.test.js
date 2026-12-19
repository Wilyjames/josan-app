// ============================================================
//  LAUF 4 · GARDIEN ① (LESER-DES-PLANS.jsonl) — buero_tag_nicht_doppelt
//  N'A AUCUN GARDIEN : CE BANC EN EST UN, SELON LE MODÈLE DE K14
//  (src/__tests__/lauf4/befunde-07-morgenfenster-der-woche.test.js).
//
//  LA MÉCANIQUE. Le trigger (supabase/migrations/20260912170000_lohn_buero_
//  prozesstabellen.sql:844-868) refuse un jour de bureau (urlaub/krank/
//  feiertag/ausfall) quand le même homme est DÉJÀ sur un chantier ce
//  jour-là — la jointure est `zuweisungen z join schichten s … where
//  z.mitarbeiter_id = v_ma and s.datum = new.datum and z.status <>
//  'abgelehnt'` (l.858-860). Elle compare `new.datum` à la COLONNE
//  `schichten.datum`, jamais à `source_key` ni au tag de semaine + wochentag
//  — la seule source que l'app elle-même tient pour sûre (mémoire de la
//  maison, lot K14 : « aucune Schicht n'est datée par schichten.datum »).
//
//  CE QUE CE BANC NE JUGE PAS À L'AVEUGLE. Il écrit directement une
//  Baustelle, une Schicht et une Zuweisung par SQL (la jointure que le
//  trigger lit ne dépend d'aucun écrivain applicatif précis), lit la forme
//  VRAIE de la jointure dans la source (`DEFINITION`, plus bas), et si cette
//  forme change un jour pour ne plus comparer `s.datum` à `new.datum`
//  directement, la première clause fait tomber le banc au lieu de mesurer
//  en silence une porte qu'il ne reconnaît plus.
//
//  LE DÉFAUT NOMMÉ, UNE FOIS LA FORME CONNUE. Tant que la jointure reste
//  `s.datum = new.datum`, un décalage de la colonne (mesuré en production du
//  10 au 12.10.2026 par le lot K14, toujours possible sur une ligne non
//  réparée) inverse le jugement du garde : il REFUSE le jour où la colonne
//  dit (à tort) qu'il y a conflit, et LAISSE PASSER le vrai jour du conflit,
//  parce que la colonne ne le nomme plus. C'est exactement l'inverse de ce
//  que le garde existe pour empêcher (Wortlaut n°143).
//
//  PGlite en mémoire, toutes les migrations du dépôt, même décor que le banc
//  de K14 (wortlaut-532-k14-plan-montag-in-berlin-pglite.test.js). Aucun
//  réseau, aucun monde touché. Joué seul (discipline RAM du lot).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const SEED = path.join(ROOT, "supabase", "seed.sql");
const BUERO_MIGRATION = "20260912170000_lohn_buero_prozesstabellen.sql";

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
const LOHN = "00000000-0000-4000-8000-0000000014a2";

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

const decaleDeUnJour = (schichtId) => db.exec(`
  select set_config('josan.intern', 'on', false);
  update public.schichten set datum = datum - 1 where id = '${schichtId}';
  select set_config('josan.intern', '', false);
`);
const buero = (maId, datum, kategorie) => als("lohn", LOHN, () => q(
  `insert into public.buero_zeiten (mitarbeiter_ref, mitarbeiter_id, datum, stunden, kategorie, akteur)
   values ('gardien1', $1, $2, 8, $3, 'Gardien1') returning id`,
  [maId, datum, kategorie]));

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
  await db.exec(`insert into auth.users (id, email) values ('${LOHN}', 'lohn-g1@test');
    insert into public.profiles (id, email, role) values ('${LOHN}', 'lohn-g1@test', 'dispo');`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

// ------------------------------------------------------------
//  LA FORME DU CODE MESURÉ. Une seule forme connue aujourd'hui.
// ------------------------------------------------------------
const MIGRATION_SRC = fs.readFileSync(path.join(MIG, BUERO_MIGRATION), "utf8");
const DEFINITION = (() => {
  const i = MIGRATION_SRC.indexOf("create or replace function public.buero_tag_nicht_doppelt");
  const j = MIGRATION_SRC.indexOf("create or replace function", i + 10);
  return MIGRATION_SRC.slice(i, j > i ? j : undefined);
})();
const GESTALT = /s\.datum\s*=\s*new\.datum/.test(DEFINITION) ? "colonne_directe" : "inconnu";

describe("LAUF 4 · gardien ① · buero_tag_nicht_doppelt (colonne, pas tag+wochentag)", () => {
  let maId, baustelleId, schichtId;

  beforeAll(async () => {
    baustelleId = (await eins("insert into public.baustellen (name) values ('Gardien1 Baustelle') returning id")).id;
    maId = (await eins("insert into public.mitarbeiter (name) values ('Gardien Un') returning id")).id;
    schichtId = (await eins(
      "insert into public.schichten (baustelle_id, datum) values ($1, '2026-11-23') returning id",
      [baustelleId])).id;
    await q("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)", [schichtId, maId]);
  });

  it("forme connue : la jointure compare s.datum à new.datum, rien d'autre", () => {
    expect(GESTALT, `forme non reconnue :\n${DEFINITION.slice(0, 500)}`).toBe("colonne_directe");
  });

  it("colonne JUSTE : un jour de bureau le même jour que la Schicht est refusé (le garde marche)", async () => {
    expect((await eins("select datum::text as d from public.schichten where id = $1", [schichtId])).d).toBe("2026-11-23");
    await expect(buero(maId, "2026-11-23", "urlaub")).rejects.toThrow(/bereits auf einer Baustelle/);
  });

  it("colonne JUSTE : la veille (pas de Schicht ce jour-là) est acceptée", async () => {
    const r = await buero(maId, "2026-11-22", "urlaub");
    expect(r).toHaveLength(1);
  });

  describe("colonne DÉCALÉE d'un jour (mesuré en production, 10-12.10.2026, lot K14)", () => {
    beforeAll(async () => {
      await decaleDeUnJour(schichtId);
      expect((await eins("select datum::text as d from public.schichten where id = $1", [schichtId])).d,
        "la colonne porte maintenant la veille").toBe("2026-11-22");
    });

    it("LE VRAI jour du conflit (23.11, où l'homme est réellement sur le chantier) n'est PLUS refusé : le doublon passe", async () => {
      const r = await buero(maId, "2026-11-23", "krank");
      expect(r, "le défaut mesuré : la colonne décalée ne nomme plus le vrai jour, le garde laisse passer un homme payé absent ET présent le même jour").toHaveLength(1);
    });

    it("LE MAUVAIS jour (22.11, où il n'y a aucune Schicht réelle) est refusé à sa place", async () => {
      await expect(buero(maId, "2026-11-22", "ausfall")).rejects.toThrow(/bereits auf einer Baustelle/);
    });
  });
});
