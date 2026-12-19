// ============================================================
//  LAUF 4 · GARDIEN ⑦ (LESER-DES-PLANS.jsonl) — ln_anfordern N'A AUCUN
//  GARDIEN : CE BANC EN EST UN, SELON LE MODÈLE DE K14
//  (src/__tests__/lauf4/befunde-07-morgenfenster-der-woche.test.js).
//
//  LA MÉCANIQUE (supabase/migrations/20260717300001_p4_ln_re_rpcs.sql,
//  fonction ln_anfordern(p_schicht_id), appelée par le trigger de
//  planification Sakra, src/modules/ln/postfach.js:248) :
//    select s.baustelle_id, s.datum into v_baustelle, v_datum …   (l.79)
//    format('Bitte den LN zur Schicht am %s hochladen.',
//           to_char(v_datum, 'DD.MM.YYYY'))                        (l.123)
//  La date imprimée dans l'avis envoyé au Sakra vient directement de
//  `s.datum`. Une seconde écriture, moins visible, en dépend aussi :
//  l'échéance de la relance `ln_korrektur` est posée à `(v_datum + 1)`
//  (l.129) — un jour après le jour que `s.datum` affirme, pas après le
//  vrai jour de la Schicht si la colonne est fausse.
//
//  LE DÉFAUT, DANS LES MOTS MÊMES DE LA CARTE. Si `s.datum` stocke la
//  veille (défaut mesuré en production du 10 au 12.10.2026, lot K14),
//  l'avis dit « Bitte den LN zur Schicht am 18.10 hochladen » pour une
//  Schicht qui a réellement lieu le 19 : le document demandé ne
//  correspond à aucune prestation réelle, et c'est une pièce facturable.
//
//  CE QUE CE BANC NE JUGE PAS À L'AVEUGLE. Il lit la forme VRAIE de la
//  fonction dans la source ; si elle change, la première clause fait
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
const RPC_MIGRATION = "20260717300001_p4_ln_re_rpcs.sql";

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

const MIGRATION_SRC = fs.readFileSync(path.join(MIG, RPC_MIGRATION), "utf8");
const DEFINITION = (() => {
  const i = MIGRATION_SRC.indexOf("create or replace function public.ln_anfordern(");
  const j = MIGRATION_SRC.indexOf("grant execute on function public.ln_anfordern", i);
  return MIGRATION_SRC.slice(i, j > i ? j : undefined);
})();
const GESTALT = /to_char\s*\(\s*v_datum\s*,\s*'DD\.MM\.YYYY'\s*\)/.test(DEFINITION) ? "colonne_directe" : "inconnu";

let compteur = 0;
async function poseSchichtAvecSakra(datum) {
  compteur += 1;
  const baustelleId = (await eins(
    "insert into public.baustellen (name) values ($1) returning id", [`Gardien7 Baustelle ${compteur}`])).id;
  const sakraId = (await eins(
    "insert into public.mitarbeiter (name, funktionen) values ($1, array['SAKRA']) returning id", [`Gardien Sept Sakra ${compteur}`])).id;
  const schichtId = (await eins(
    "insert into public.schichten (baustelle_id, datum) values ($1, $2) returning id", [baustelleId, datum])).id;
  // Le profil DOIT exister AVANT la Zuweisung : le trigger automatique
  // (ln_anfordern) se déclenche dès l'INSERT ci-dessous et cherche tout de
  // suite le profil actif du Sakra pour lui envoyer l'avis.
  const authId = (await eins("insert into auth.users (id, email) values (gen_random_uuid(), $1) returning id",
    [`g7-sakra-${compteur}@test`])).id;
  const profilId = (await eins(
    "insert into public.profiles (id, email, mitarbeiter_uuid, aktiv) values ($1, $2, $3, true) returning id",
    [authId, `g7-sakra-${compteur}@test`, sakraId])).id;
  await q("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)", [schichtId, sakraId]);
  return { sakraId, schichtId, profilId };
}

describe("LAUF 4 · gardien ⑦ · ln_anfordern (la date imprimée au Sakra vient de s.datum)", () => {
  it("forme connue : to_char(v_datum, 'DD.MM.YYYY') lu depuis s.datum, rien d'autre", () => {
    expect(GESTALT, `forme non reconnue :\n${DEFINITION.slice(0, 500)}`).toBe("colonne_directe");
  });

  // CONSTAT EN PLUS DE LA CITATION DE LA CARTE : ln_anfordern n'a pas besoin
  // d'être appelée à la main pour ce banc — un trigger AUTOMATIQUE l'appelle
  // déjà dès qu'une Zuweisung de fonction SAKRA est créée (supabase/
  // migrations/20260717300002_p4_ln_re_triggers.sql, §1 : « Zuweisung de
  // fonction Sakra créée → ln_anfordern automatique »). `poseSchichtAvecSakra`
  // insère cette Zuweisung ; l'avis et la relance existent donc déjà avant
  // tout appel manuel. Ce chemin AUTOMATIQUE est celui que l'app joue
  // réellement ; un appel manuel resterait possible (l'appelant nommé par la
  // carte, src/modules/ln/postfach.js:248, en est un autre), mais ce n'est
  // pas le chemin mesuré ici.
  it("colonne JUSTE : l'avis automatique dit la Schicht am 19.10.2026, et l'échéance de relance suit le 20.10", async () => {
    const { profilId } = await poseSchichtAvecSakra("2026-10-19");
    const avis = await eins(
      "select text from public.notifications where empfaenger_id = $1 and typ = 'ln_angefordert'", [profilId]);
    expect(avis.text).toBe("Bitte den LN zur Schicht am 19.10.2026 hochladen.");
    const er = await eins(
      "select naechste_am::date::text as t from public.erinnerungen where typ = 'ln_korrektur' and empfaenger_id = $1", [profilId]);
    expect(er.t).toBe("2026-10-20");
  });

  it("colonne DÉCALÉE (défaut mesuré par K14) : l'avis automatique dit « am 18.10.2026 » pour une Schicht du 19 — exactement le cas de la carte", async () => {
    // Le vrai jour est le 19.10 ; s.datum (défaut) stocke la veille, 18.10.
    const { profilId } = await poseSchichtAvecSakra("2026-10-18");
    const avis = await eins(
      "select text from public.notifications where empfaenger_id = $1 and typ = 'ln_angefordert'", [profilId]);
    expect(avis.text,
      "le défaut nommé par LESER-DES-PLANS.jsonl : le document demandé ne correspond à aucune prestation réelle").toBe(
      "Bitte den LN zur Schicht am 18.10.2026 hochladen.");
    const er = await eins(
      "select naechste_am::date::text as t from public.erinnerungen where typ = 'ln_korrektur' and empfaenger_id = $1", [profilId]);
    expect(er.t, "conséquence en plus de la carte : l'échéance de relance suit elle aussi la date fausse").toBe("2026-10-19");
  });

  it("idempotent : un appel manuel après le passage automatique ne recrée rien, bereits_vorhanden=true", async () => {
    const { schichtId } = await poseSchichtAvecSakra("2026-10-19");
    const r2 = await eins("select public.ln_anfordern($1) as r", [schichtId]);
    expect(r2.r.bereits_vorhanden, "le trigger automatique a déjà posé la ligne LN").toBe(true);
    const n = await eins("select count(*)::int as n from public.leistungsnachweise where schicht_id = $1", [schichtId]);
    expect(n.n).toBe(1);
  });
});
