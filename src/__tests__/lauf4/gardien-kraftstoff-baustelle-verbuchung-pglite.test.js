// ============================================================
//  LAUF 4 · GARDIEN ⑨ (LESER-DES-PLANS.jsonl) — « la vue de rentabilité »
//  (kraftstoff_baustelle_verbuchung) N'A AUCUN GARDIEN : CE BANC EN EST UN,
//  SELON LE MODÈLE DE K14 (src/__tests__/lauf4/befunde-07-morgenfenster-
//  der-woche.test.js).
//
//  LA MÉCANIQUE (supabase/migrations/20260718700000_p7_statistik_
//  rentabilitaet.sql, fonction kraftstoff_baustelle_verbuchung, trigger
//  BEFORE INSERT/UPDATE/DELETE sur kraftstoff_anfragen) : quand une demande
//  de carburant liée à une Schicht devient comptable, elle lit
//    select baustelle_id, datum into v_bs, v_tag from schichten where id = new.schicht_id   (l.383)
//  et verse le montant dans agg_kosten_baustelle SOUS `v_tag` (= s.datum).
//  La vue `stats_rentabilitaet_baustelle` (lue par personne d'autre que ce
//  banc selon la carte : « w532-k14-pruefen ⑮ seulement pour le lien
//  Schicht-demande, la vue elle-même n'est relue par personne ») calcule
//  ensuite von=min(tag), bis=max(tag) : la fenêtre affichée du chantier.
//
//  LE DÉFAUT, DÉRIVÉ DE LA SOURCE. Si `s.datum` stocke la veille (défaut
//  mesuré en production du 10 au 12.10.2026, lot K14), le coût carburant
//  est versé un jour trop tôt dans agg_kosten_baustelle — et si c'est le
//  SEUL jour d'activité du chantier, von ET bis de la fenêtre de
//  rentabilité se décalent d'un jour tous les deux : le bénéfice affiché
//  compare un coût à une fenêtre qui ne correspond plus au jour réel du
//  chantier (LESER-DES-PLANS.jsonl : « le bénéfice se compare à des coûts
//  d'un autre jour »).
//
//  CE QUE CE BANC NE JUGE PAS À L'AVEUGLE. Il lit la forme VRAIE de la
//  lecture dans la source ; si elle change, la première clause fait tomber
//  le banc plutôt que de mesurer en silence un code qu'il ne reconnaît plus.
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
const RENTA_MIGRATION = "20260718700000_p7_statistik_rentabilitaet.sql";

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

const MIGRATION_SRC = fs.readFileSync(path.join(MIG, RENTA_MIGRATION), "utf8");
const DEFINITION = (() => {
  const i = MIGRATION_SRC.indexOf("create or replace function public.kraftstoff_baustelle_verbuchung");
  const j = MIGRATION_SRC.indexOf("drop trigger if exists trg_25_kosten_baustelle", i);
  return MIGRATION_SRC.slice(i, j > i ? j : undefined);
})();
const GESTALT = /select\s+baustelle_id,\s*datum\s+into\s+v_bs,\s*v_tag\s+from\s+public\.schichten/.test(DEFINITION)
  ? "colonne_directe" : "inconnu";

let compteur = 0;
async function poseDemandeCarburant(datumSchicht, betrag) {
  compteur += 1;
  const baustelleId = (await eins(
    "insert into public.baustellen (name) values ($1) returning id", [`Gardien9 Baustelle ${compteur}`])).id;
  const maId = (await eins(
    "insert into public.mitarbeiter (name) values ($1) returning id", [`Gardien Neuf ${compteur}`])).id;
  const schichtId = (await eins(
    "insert into public.schichten (baustelle_id, datum) values ($1, $2) returning id", [baustelleId, datumSchicht])).id;
  await q(
    `insert into public.kraftstoff_anfragen (mitarbeiter_id, schicht_id, status, betrag_freigegeben)
     values ($1, $2, 'angenommen', $3)`, [maId, schichtId, betrag]);
  return { baustelleId };
}
const aggDuChantier = (baustelleId) =>
  eins("select tag::text as tag, kraftstoff from public.agg_kosten_baustelle where baustelle_id = $1", [baustelleId]);

describe("LAUF 4 · gardien ⑨ · la vue de rentabilité (kraftstoff_baustelle_verbuchung, colonne pas tag+wochentag)", () => {
  it("forme connue : baustelle_id et datum lus directement depuis schichten", () => {
    expect(GESTALT, `forme non reconnue :\n${DEFINITION.slice(0, 500)}`).toBe("colonne_directe");
  });

  it("colonne JUSTE : le coût carburant du 23.11 est versé sous le 23.11", async () => {
    const { baustelleId } = await poseDemandeCarburant("2026-11-23", 42.5);
    const agg = await aggDuChantier(baustelleId);
    expect(agg.tag).toBe("2026-11-23");
    expect(Number(agg.kraftstoff)).toBe(42.5);
  });

  it("colonne DÉCALÉE : la Schicht réelle du 23.11 verse son coût sous le 22.11, la fenêtre de rentabilité (von=bis) se décale avec", async () => {
    // Le vrai jour est le 23.11 ; s.datum (défaut mesuré par K14) stocke la veille.
    const { baustelleId } = await poseDemandeCarburant("2026-11-22", 42.5);
    const agg = await aggDuChantier(baustelleId);
    expect(agg.tag,
      "le défaut nommé par LESER-DES-PLANS.jsonl : le coût tombe un jour trop tôt dans l'agrégat").toBe("2026-11-22");
    // Seul jour d'activité du chantier : von et bis de la fenêtre (vue
    // stats_rentabilitaet_baustelle, min/max(tag)) valent tous les deux ce
    // jour faux — mesuré directement sur l'agrégat, sans passer par la vue
    // (qui exige authorize('rentabilitaet.select'), hors du périmètre de ce
    // banc : c'est agg_kosten_baustelle que ce lecteur écrit réellement).
    const fenetre = await eins(
      "select min(tag)::text as von, max(tag)::text as bis from public.agg_kosten_baustelle where baustelle_id = $1",
      [baustelleId]);
    expect(fenetre).toEqual({ von: "2026-11-22", bis: "2026-11-22" });
    expect(fenetre.von).not.toBe("2026-11-23");
  });

  it("le retrait (annulation de la demande) retire exactement ce qui avait été versé, sous le même jour", async () => {
    const baustelleId = (await eins("insert into public.baustellen (name) values ('Gardien9 retrait') returning id")).id;
    const maId = (await eins("insert into public.mitarbeiter (name) values ('Gardien Neuf retrait') returning id")).id;
    const schichtId = (await eins(
      "insert into public.schichten (baustelle_id, datum) values ($1, '2026-11-22') returning id", [baustelleId])).id;
    const demandeId = (await eins(
      `insert into public.kraftstoff_anfragen (mitarbeiter_id, schicht_id, status, betrag_freigegeben)
       values ($1, $2, 'angenommen', 42.5) returning id`, [maId, schichtId])).id;
    const avant = await aggDuChantier(baustelleId);
    expect(Number(avant.kraftstoff)).toBe(42.5);
    await q("delete from public.kraftstoff_anfragen where id = $1", [demandeId]);
    const apres = await eins("select kraftstoff from public.agg_kosten_baustelle where baustelle_id = $1", [baustelleId]);
    expect(Number(apres.kraftstoff)).toBe(0);
  });
});
