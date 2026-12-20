// ============================================================
//  LAUF 4 · GARDIEN (LESER-DES-PLANS.jsonl, réserve de la coordination) —
//  listWeeksTables N'EST PAS « ohne_wache » dans la carte (w532-k14-pruefen
//  ⑪ compte les semaines justes et décalées séparément), mais la carte dit
//  elle-même : « un monde à moitié réparé est plus dangereux qu'un monde
//  faux ». Ce banc joue CE cas précis, selon le modèle de K14 (src/
//  __tests__/lauf4/befunde-07-morgenfenster-der-woche.test.js).
//
//  LA MÉCANIQUE (src/data/repositories/planung.js:587, listWeeksTables) :
//    select tag, monday from plan_wochen
//      where kopf is not null and deleted_at is null
//      order by monday ascending
//  L'ORDRE DE NAVIGATION entre semaines vient UNIQUEMENT de `monday`
//  (jamais du tag ni d'un numéro de semaine calculé).
//
//  LES DEUX FORMES DU MONDE, PROUVÉES SÉPARÉMENT (LESER-DES-PLANS.jsonl) :
//   ① DÉCALAGE UNIFORME (toutes les semaines décalées de la même veille,
//      le cas mesuré en production du 10 au 12.10.2026, lot K14) : l'ordre
//      RELATIF des lundis ne change pas — un décalage constant conserve
//      une suite croissante. C'est pourquoi ce défaut est resté invisible
//      ici pendant trois jours.
//   ② DÉCALAGE PARTIEL (une réparation lancée pendant que d'autres
//      semaines attendent encore, le cas que la coordination demande de
//      jouer) : la semaine réparée porte désormais son VRAI lundi, les
//      autres encore la veille. Deux semaines de test RAPPROCHÉES (telles
//      que les gabarits/semis peuvent en écrire, hors cadence hebdomadaire
//      stricte) peuvent alors se RETROUVER AU MÊME lundi stocké — une
//      égalité que `order by monday` ne départage pas chronologiquement :
//      l'ordre entre elles devient celui, arbitraire, de leur écriture
//      physique, pas celui du calendrier réel.
//
//  CE QUE CE BANC NE JUGE PAS À L'AVEUGLE. Il lit la forme VRAIE de la
//  requête dans la source ; si elle change (un ORDER BY secondaire posé,
//  par exemple), la première clause fait tomber le banc plutôt que de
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
const REPO_SRC = fs.readFileSync(path.join(ROOT, "src", "data", "repositories", "planung.js"), "utf8");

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

const DEFINITION = (() => {
  const i = REPO_SRC.indexOf("async function listWeeksTables()");
  const j = REPO_SRC.indexOf("\n}", i);
  return REPO_SRC.slice(i, j > i ? j + 2 : undefined);
})();
const GESTALT = /\.order\(\s*"monday"\s*,\s*\{\s*ascending:\s*true\s*\}\s*\)/.test(DEFINITION)
  && /\.not\(\s*"kopf"\s*,\s*"is"\s*,\s*null\s*\)/.test(DEFINITION)
  ? "order_by_monday_seul" : "inconnu";

/** La même requête que listWeeksTables, rejouée telle quelle en SQL : ce
 *  banc ne recopie pas la logique à côté, il exécute la forme mesurée. */
const listerTags = async () => (await q(
  "select tag from public.plan_wochen where kopf is not null and deleted_at is null order by monday asc")).map((r) => r.tag);

let compteur = 0;
const poseSemaine = (tag, monday) => {
  compteur += 1;
  return q("insert into public.plan_wochen (tag, monday, kopf) values ($1, $2, '{}'::jsonb)", [`${tag}-${compteur}`, monday]);
};

describe("LAUF 4 · gardien · listWeeksTables (l'ordre de navigation vient SEUL de monday)", () => {
  it("forme connue : order by monday ascendant, rien d'autre comme tri", () => {
    expect(GESTALT, `forme non reconnue :\n${DEFINITION.slice(0, 400)}`).toBe("order_by_monday_seul");
  });

  it("DÉCALAGE UNIFORME : trois semaines toutes décalées à la veille gardent leur ordre chronologique", async () => {
    // Semaines proches (gabarits/semis), toutes décalées de -1 jour.
    await poseSemaine("A", "2026-11-19"); // vrai 20
    await poseSemaine("B", "2026-11-20"); // vrai 21
    await poseSemaine("C", "2026-11-21"); // vrai 22
    const tags = await listerTags();
    expect(tags.map((t) => t[0])).toEqual(["A", "B", "C"]);
  });

  it("DÉCALAGE PARTIEL — le cas demandé par la coordination : une semaine réparée tombe au MÊME lundi stocké qu'une non réparée, l'ordre se mélange", async () => {
    // D (vrai 2026-12-07) réparée : stocke son vrai lundi.
    // E (vrai 2026-12-08) PAS réparée : stocke la veille, 2026-12-07 — le
    // MÊME jour que D. Écrite APRÈS D : si l'égalité se départageait par
    // ordre d'écriture, E apparaîtrait après D, dans le bon sens ; ce banc
    // écrit E AVANT D pour que l'ordre réel du calendrier (D avant E) soit
    // la seule façon de les distinguer correctement — et montre que
    // `order by monday` seul n'y suffit pas.
    await poseSemaine("E_non_reparee", "2026-12-07");
    await poseSemaine("D_reparee", "2026-12-07");
    const tags = await listerTags();
    const iD = tags.findIndex((t) => t.startsWith("D_reparee"));
    const iE = tags.findIndex((t) => t.startsWith("E_non_reparee"));
    // Le défaut nommé par la coordination : D (vrai 07.12) et E (vrai
    // 08.12) sont à égalité sur `monday` (toutes deux "2026-12-07"), donc
    // leur ordre relatif dans la navigation est celui de l'écriture
    // physique (E avant D ici), PAS celui du calendrier réel (D avant E).
    expect(iE, "E apparaît avant D : l'ordre affiché contredit le calendrier réel").toBeLessThan(iD);
  });
});
