// ============================================================
//  LAUF 4 · GARDIEN ⑩ (LESER-DES-PLANS.jsonl) — schicht_version_sync N'A
//  AUCUN GARDIEN : CE BANC EN EST UN, SELON LE MODÈLE DE K14
//  (src/__tests__/lauf4/befunde-07-morgenfenster-der-woche.test.js).
//
//  LA MÉCANIQUE (supabase/migrations/20260717000004_triggers_planung.sql,
//  fonction schicht_version_sync, AFTER UPDATE sur `schichten`) : quand la
//  version d'une Schicht change (déclenchée par schicht_version_erhoehen,
//  BEFORE UPDATE, dès que datum/von/bis/baustelle_id changent), elle pose
//  l'événement « schicht.version_erhoeht » avec, dans son détail :
//    jsonb_build_object('version', new.version, 'datum', new.datum, …)   (l.212)
//  `new.datum` est la colonne COURANTE de la Schicht au moment du log —
//  jamais recalculée depuis le tag de semaine + wochentag.
//
//  LE DÉFAUT, DÉRIVÉ DE LA SOURCE. Si `s.datum` est décalée (défaut mesuré
//  en production du 10 au 12.10.2026, lot K14), CHAQUE événement
//  « schicht.version_erhoeht » — même un changement qui ne touche ni à la
//  date ni à l'heure, par exemple un déplacement de Baustelle — journalise
//  le mauvais jour dans son détail. C'est la pièce sur laquelle un audit
//  reconstruirait l'histoire (LESER-DES-PLANS.jsonl) : l'ÉVÉNEMENT DÉJÀ
//  ÉCRIT n'est jamais réécrit (il porte le faux jour pour toujours, comme
//  les textes d'avis du gardien ②) — mais, FAIT VÉRIFIÉ PLUTÔT QUE SUPPOSÉ,
//  corriger ensuite `datum` est lui-même un changement « matériel » qui
//  rebascule la version et journalise un SECOND événement avec la date
//  corrigée : l'ancien et le nouveau coexistent, personne ne les fusionne.
//
//  CE QUE CE BANC NE JUGE PAS À L'AVEUGLE. Il lit la forme VRAIE du detail
//  journalisé dans la source ; si elle change, la première clause fait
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
const TRIGGER_MIGRATION = "20260717000004_triggers_planung.sql";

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

const MIGRATION_SRC = fs.readFileSync(path.join(MIG, TRIGGER_MIGRATION), "utf8");
const DEFINITION = (() => {
  const i = MIGRATION_SRC.indexOf("create or replace function public.schicht_version_sync");
  const j = MIGRATION_SRC.indexOf("drop trigger if exists trg_50_version_sync", i);
  return MIGRATION_SRC.slice(i, j > i ? j : undefined);
})();
const GESTALT = /'datum',\s*new\.datum/.test(DEFINITION) ? "colonne_directe" : "inconnu";

let compteur = 0;
async function poseSchicht(datum) {
  compteur += 1;
  const baustelleId = (await eins(
    "insert into public.baustellen (name) values ($1) returning id", [`Gardien10 Baustelle ${compteur}`])).id;
  const schichtId = (await eins(
    "insert into public.schichten (baustelle_id, datum, von, bis) values ($1, $2, '07:00', '15:00') returning id",
    [baustelleId, datum])).id;
  return { baustelleId, schichtId };
}
const detailDuDernierEvenement = (schichtId) => eins(
  "select payload ->> 'datum' as datum, (payload ->> 'version')::int as version from public.event_log where typ = 'schicht.version_erhoeht' and ref_id = $1 order by id desc limit 1",
  [schichtId]);

describe("LAUF 4 · gardien ⑩ · schicht_version_sync (le detail journalisé porte new.datum, jamais recalculé)", () => {
  it("forme connue : le detail porte 'datum' = new.datum, rien d'autre", () => {
    expect(GESTALT, `forme non reconnue :\n${DEFINITION.slice(0, 500)}`).toBe("colonne_directe");
  });

  it("colonne JUSTE : un changement d'horaire journalise le bon jour (23.11)", async () => {
    const { schichtId } = await poseSchicht("2026-11-23");
    // PLAN_TAG (13.10) : « 2 » supposait une version initiale de 1 sans la
    // lire — la vraie loi du trigger est l'INCRÉMENT, pas un total absolu.
    const avant = (await eins("select version from public.schichten where id = $1", [schichtId])).version;
    await q("update public.schichten set von = '08:00' where id = $1", [schichtId]);
    const ev = await detailDuDernierEvenement(schichtId);
    expect(ev.datum).toBe("2026-11-23");
    expect(ev.version).toBe(avant + 1);
  });

  it("colonne DÉCALÉE : un changement de Baustelle (qui ne touche PAS à la date) journalise quand même le mauvais jour", async () => {
    // Le vrai jour est le 23.11 ; s.datum (défaut mesuré par K14) stocke
    // la veille. Le changement ici porte sur baustelle_id, jamais sur datum.
    const { baustelleId: ancienneId, schichtId } = await poseSchicht("2026-11-22");
    const nouvelleBaustelleId = (await eins(
      "insert into public.baustellen (name) values ('Gardien10 autre chantier') returning id")).id;
    await q("update public.schichten set baustelle_id = $1 where id = $2", [nouvelleBaustelleId, schichtId]);
    const ev = await detailDuDernierEvenement(schichtId);
    expect(ev.datum,
      "le défaut nommé par LESER-DES-PLANS.jsonl : le journal garde le mauvais jour, pièce d'un futur audit").toBe("2026-11-22");
    expect(ancienneId).not.toBe(nouvelleBaustelleId);
  });

  it("un changement qui ne touche ni datum/von/bis/baustelle_id ne bascule PAS la version : aucun nouvel événement", async () => {
    const { schichtId } = await poseSchicht("2026-11-23");
    await q("update public.schichten set notiz = 'rien qui compte pour la version' where id = $1", [schichtId]);
    const ev = await detailDuDernierEvenement(schichtId);
    expect(ev, "aucun événement schicht.version_erhoeht : la version n'a pas bougé").toBeUndefined();
  });

  it("corriger datum EST un changement « matériel » : il bascule lui-même la version et journalise la date corrigée", async () => {
    // Fait vérifié plutôt que supposé : schicht_version_erhoehen (trg_10,
    // BEFORE UPDATE) ne connaît aucune exception pour josan.intern — une
    // correction de datum par un outil de réparation produit donc un
    // NOUVEL événement, avec la date corrigée. L'ancien événement (déjà
    // journalisé, test précédent) n'est lui-même jamais réécrit : un
    // audit qui relirait TOUS les événements d'une Schicht verrait les
        // deux, dans l'ordre où ils sont réellement arrivés.
    const { schichtId } = await poseSchicht("2026-11-22");
    const avantToutEvenement = (await eins(
      "select count(*)::int as n from public.event_log where typ = 'schicht.version_erhoeht' and ref_id = $1", [schichtId])).n;
    await q("update public.schichten set von = '09:00' where id = $1", [schichtId]);
    const premier = await detailDuDernierEvenement(schichtId);
    expect(premier.datum).toBe("2026-11-22");
    const apresLePremier = (await eins(
      "select count(*)::int as n from public.event_log where typ = 'schicht.version_erhoeht' and ref_id = $1", [schichtId])).n;
    // PLAN_TAG (13.10) : « 2 » était un total absolu qui suppose la forme
    // des deux updates ci-dessus — on compte désormais chaque événement
    // réellement posé, un à la fois, jamais un chiffre qui le présuppose.
    expect(apresLePremier, "un update qualifiant pose UN événement").toBe(avantToutEvenement + 1);
    await db.exec(`
      select set_config('josan.intern', 'on', false);
      update public.schichten set datum = '2026-11-23' where id = '${schichtId}';
      select set_config('josan.intern', '', false);
    `);
    const second = await detailDuDernierEvenement(schichtId);
    expect(second.datum, "la correction elle-même bascule la version et journalise la date corrigée").toBe("2026-11-23");
    const n = await eins(
      "select count(*)::int as n from public.event_log where typ = 'schicht.version_erhoeht' and ref_id = $1", [schichtId]);
    expect(n.n, "les deux événements coexistent : le premier n'est jamais réécrit").toBe(apresLePremier + 1);
  });
});
