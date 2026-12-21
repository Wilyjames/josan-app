// ============================================================
//  ABW-PROD-BAUSTELLE-LOESCHEN-FK-01 — LE JOURNAL DE SUPPRESSION DOIT
//  SURVIVRE À CE QU'IL CONSIGNE.
//
//  LE FAIT, MESURÉ EN PRODUCTION PAR LES UTILISATEURS. Le 22.10.2026 entre
//  14:42 et 14:47 UTC, cinq suppressions de Baustelle ont échoué — Proprietaire
//  quatre fois, t.yaffo une fois — avec le même motif :
//    insert or update on table "baustellen_loeschungen" violates foreign key
//    constraint "baustellen_loeschungen_baustelle_id_fkey"
//
//  CE BANC NE CROIT PAS CE MESSAGE SUR PAROLE : il rejoue l'appel RÉEL de
//  `public.baustelle_tabellen_loeschen` sur PGlite, avec TOUTES les migrations
//  de la maison, sous un rôle qui porte `config.write`, sur une Baustelle qui
//  a des Schichten — et il obtient le message de production au caractère près
//  dès qu'on remet la clef étrangère. C'est la clause ③, et c'est elle qui
//  prouve que la migration est bien la cause de la guérison : elle recrée la
//  contrainte dans sa propre transaction, voit l'échec revenir, puis la
//  retire. Un banc vert ne vaut que s'il sait redevenir rouge.
//
//  LA MIGRATION mesurée ici :
//  supabase/migrations/20261022220000_sim5_baustellen_loeschungen_ueberlebt_was_sie_bezeugt.sql
//  Elle est ÉCRITE et JAMAIS APPLIQUÉE (aucun `supabase db push`, aucun
//  déploiement) : seul ce banc l'exécute, en mémoire.
//
//  DEUX CHOSES QUE LA MESURE A CORRIGÉES DANS MON PROPRE DIAGNOSTIC :
//   · j'avais écrit que la cascade laissait un travail À MOITIÉ FAIT. FAUX :
//     la fonction est UNE instruction, donc tout est annulé. Après l'échec, la
//     Baustelle et ses Schichten sont encore là (clause ④). Le défaut est que
//     la suppression ne part pas, pas qu'elle part à demi.
//   · j'avais soupçonné un second défaut sans le prouver : la cascade cherche
//     ses tables dans `pg_constraint`, et `baustellen_loeschungen` est classée
//     `betrieb` — elle effaçait donc aussi les traces des suppressions passées
//     de ce chantier. Mesuré en clause ⑤ : la mémoire est bien emportée par le
//     geste même qui devait l'écrire, et retirer la clef étrangère la sort de
//     ce balayage par la même occasion.
//
//  Décor et chargement des migrations : le modèle de la maison
//  (src/__tests__/lauf4/gardien-buero-tag-nicht-doppelt-pglite.test.js).
//  Données inventées : « P-FK-PROD-… ». Joué seul, --maxWorkers=1.
//
//  Écrit par O4 — périmètre étendu par écrit au §0 bis le 22.10 à 22 h 02
//  (délégation de Proprietaire, pour ce seul ordre, sur sim5/korrektur-o4).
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
const MIGRATION = "20261022220000_sim5_baustellen_loeschungen_ueberlebt_was_sie_bezeugt.sql";
const KASKADE = "20260912390000_k6b_die_kaskade_sucht_wo_die_daten_wirklich_sind.sql";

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
/** Le rôle qui porte `config.write` (seed_config.sql:153). Fixture de banc :
 *  on se PRÉSENTE comme administrator, aucun droit n'est modifié. */
const SUB = "00000000-0000-4000-8000-00000000f401";
async function als(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB, user_role: "administrator", role: "authenticated" })]);
  try { return await fn(); } finally {
    // après une instruction refusée, la connexion est en état abandonné : le
    // ménage ne doit pas remplacer le motif de l'échec par le sien.
    await db.query("select set_config('request.jwt.claims', '', false)").catch(() => {});
  }
}
/** Le motif d'un refus, ou "" si le geste a passé. On capture la promesse
 *  rejetée explicitement : un `try/catch` autour d'un `await` laisse échapper
 *  le rejet que PGlite remonte depuis son protocole. */
const motifDe = (p) => Promise.resolve(p).then(() => "", (e) => String(e && e.message ? e.message : e).split("\n")[0]);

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
  await db.exec("set timezone to 'UTC'");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

let compteur = 0;
/** Une Baustelle AVEC une Schicht — le cas de l'ordre — et un run de journal. */
async function decor(nom) {
  compteur += 1;
  const b = await un("insert into public.baustellen (name) values ($1) returning id", [nom]);
  await un("insert into public.schichten (baustelle_id, datum, von, bis) values ($1,$2,'07:00','15:00') returning id",
    [b.id, "2026-11-02"]);
  const lauf = await un("insert into public.baustellen_loeschlaeufe (wer, grund) values ($1,$2) returning id",
    [`banc-fk-${compteur}`, "ABW-PROD-BAUSTELLE-LOESCHEN-FK-01"]);
  return { baustelleId: b.id, laufId: lauf.id };
}
const supprime = (nom, laufId) =>
  als(() => un("select public.baustelle_tabellen_loeschen($1,$2,false) as j", [nom, laufId]));

const SRC_MIGRATION = () => fs.readFileSync(path.join(MIG, MIGRATION), "utf8");
const SRC_KASKADE = () => fs.readFileSync(path.join(MIG, KASKADE), "utf8");

describe("ABW-PROD-BAUSTELLE-LOESCHEN-FK-01 · la forme de la cause", () => {
  it("① la cascade supprime ENCORE la ligne avant d'écrire son journal", () => {
    // Si un jour quelqu'un inverse ces deux lignes, ce banc doit TOMBER plutôt
    // que de continuer à mesurer une cause qui n'existe plus.
    const s = SRC_KASKADE();
    const iDelete = s.indexOf("delete from public.baustellen where id = v_id");
    const iInsert = s.indexOf("insert into public.baustellen_loeschungen");
    expect(iDelete, "le delete de la ligne baustellen").toBeGreaterThan(-1);
    expect(iInsert, "l'insert du journal").toBeGreaterThan(-1);
    expect(iInsert, "le journal s'écrit APRÈS la suppression du parent")
      .toBeGreaterThan(iDelete);
  });

  it("② la migration ne fait QUE retirer la clef étrangère", () => {
    const s = SRC_MIGRATION();
    expect(s).toMatch(/alter table public\.baustellen_loeschungen\s+drop constraint if exists baustellen_loeschungen_baustelle_id_fkey;/);
    // rien qui supprime, vide ou déplace des données : une migration de
    // suppression de contrainte, et un commentaire de colonne.
    expect(s, "aucun delete").not.toMatch(/^\s*delete\s+from/im);
    expect(s, "aucun truncate").not.toMatch(/truncate/i);
    expect(s, "aucun drop de table").not.toMatch(/drop\s+table/i);
    expect(s, "aucun grant").not.toMatch(/^\s*grant\s/im);
  });

  it("③ la clef étrangère n'est plus là, et la colonne a gardé son sens", async () => {
    const c = await un(`select count(*)::int c from pg_constraint
      where conname = 'baustellen_loeschungen_baustelle_id_fkey'`);
    expect(c.c, "la contrainte est retirée par la migration").toBe(0);
    const col = await un(`select 1 as x from information_schema.columns
      where table_schema='public' and table_name='baustellen_loeschungen' and column_name='baustelle_id'`);
    expect(col, "la colonne, elle, reste : c'est une mémoire").toBeTruthy();
  });
});

describe("ABW-PROD-BAUSTELLE-LOESCHEN-FK-01 · le geste des utilisateurs", () => {
  it("④ supprimer une Baustelle QUI A DES SCHICHTEN passe, et laisse sa trace", async () => {
    const { baustelleId, laufId } = await decor("P-FK-PROD-A");
    const r = await supprime("P-FK-PROD-A", laufId);
    expect(r.j, "la cascade rend son compte rendu").toBeTruthy();
    expect(r.j.simulation).toBe(false);

    const reste = await un("select count(*)::int c from public.baustellen where name='P-FK-PROD-A'");
    expect(reste.c, "le chantier est parti").toBe(0);
    const sch = await un("select count(*)::int c from public.schichten where baustelle_id=$1", [baustelleId]);
    expect(sch.c, "ses Schichten aussi").toBe(0);

    const j = await un(`select baustelle_name, baustelle_id from public.baustellen_loeschungen
      where lauf_id = $1`, [laufId]);
    expect(j, "LA TRACE EXISTE — c'est tout l'objet de ce journal").toBeTruthy();
    expect(j.baustelle_name).toBe("P-FK-PROD-A");
    expect(j.baustelle_id, "et elle porte l'id du chantier disparu").toBe(baustelleId);
  });

  it("⑤ LA CLEF ÉTRANGÈRE ÉTAIT BIEN LA CAUSE : remise, l'échec de production revient", async () => {
    const { laufId } = await decor("P-FK-PROD-B");
    // on remet la contrainte TELLE QU'ELLE ÉTAIT (j1_journale_und_audits.sql),
    // le temps d'une mesure, puis on la retire.
    // `not valid` : on n exige pas qu elle valide les lignes DEJA ecrites —
    // elles ne le peuvent plus (clause ⑧). Elle mord sur les INSERT a venir,
    // et c est exactement ce qu on mesure ici.
    await db.exec(`alter table public.baustellen_loeschungen
      add constraint baustellen_loeschungen_baustelle_id_fkey
      foreign key (baustelle_id) references public.baustellen (id) on delete set null
      not valid`);
    const motif = await motifDe(supprime("P-FK-PROD-B", laufId));
    await db.exec(`alter table public.baustellen_loeschungen
      drop constraint baustellen_loeschungen_baustelle_id_fkey`);

    // LE MESSAGE DE PRODUCTION, au caractère près.
    expect(motif, "le motif des cinq suppressions du 22.10")
      .toContain('insert or update on table "baustellen_loeschungen" violates foreign key constraint');
    expect(motif).toContain("baustellen_loeschungen_baustelle_id_fkey");
  });

  it("⑥ et RIEN n'était fait à moitié : l'échec annulait tout", async () => {
    // Ma propre erreur de diagnostic, corrigée par la mesure : j'avais écrit
    // que la cascade laissait un travail à moitié fait. La fonction est UNE
    // instruction, donc l'échec annule tout — le chantier reste entier.
    const { baustelleId, laufId } = await decor("P-FK-PROD-C");
    // `not valid` : on n exige pas qu elle valide les lignes DEJA ecrites —
    // elles ne le peuvent plus (clause ⑧). Elle mord sur les INSERT a venir,
    // et c est exactement ce qu on mesure ici.
    await db.exec(`alter table public.baustellen_loeschungen
      add constraint baustellen_loeschungen_baustelle_id_fkey
      foreign key (baustelle_id) references public.baustellen (id) on delete set null
      not valid`);
    expect(await motifDe(supprime("P-FK-PROD-C", laufId)), "le refus attendu")
      .toContain("baustellen_loeschungen_baustelle_id_fkey");
    await db.exec(`alter table public.baustellen_loeschungen
      drop constraint baustellen_loeschungen_baustelle_id_fkey`);

    expect((await un("select count(*)::int c from public.baustellen where name='P-FK-PROD-C'")).c,
      "le chantier est encore là").toBe(1);
    expect((await un("select count(*)::int c from public.schichten where baustelle_id=$1", [baustelleId])).c,
      "sa Schicht aussi").toBe(1);
    expect((await un("select count(*)::int c from public.baustellen_loeschungen where lauf_id=$1", [laufId])).c,
      "et aucune trace : la suppression n'a pas eu lieu, voilà le défaut").toBe(0);
  });

  it("⑧ et la clef ne PEUT PLUS être remise : les traces légitimes l'en empêchent", async () => {
    // TROUVE PAR LA MESURE, et je ne l avais pas prevu : l `ALTER ADD
    // CONSTRAINT` valide les lignes DEJA presentes. Or le journal porte
    // maintenant la trace de P-FK-PROD-A (clause ④), dont le chantier est
    // parti — une ligne parfaitement legitime, et qui ne pourra JAMAIS
    // satisfaire une clef vers la table vivante.
    // C est la preuve la plus forte que cette clef n avait rien a faire la :
    // non seulement elle empechait d ecrire la memoire, mais elle devient
    // elle-meme impossible des la premiere suppression correctement journalisee.
    const orpheline = await un(`select count(*)::int c from public.baustellen_loeschungen j
      where j.baustelle_id is not null
        and not exists (select 1 from public.baustellen b where b.id = j.baustelle_id)`);
    expect(orpheline.c, "au moins une trace legitime d un chantier disparu")
      .toBeGreaterThan(0);

    const motif = await motifDe(db.exec(`alter table public.baustellen_loeschungen
      add constraint baustellen_loeschungen_baustelle_id_fkey_essai
      foreign key (baustelle_id) references public.baustellen (id) on delete set null`));
    expect(motif, "la contrainte refuse de se poser sur l existant")
      .toContain("violates foreign key constraint");
  });

  it("⑦ le geste n'emporte plus la MÉMOIRE des suppressions passées", async () => {
    // Le second effet, soupçonné puis mesuré. La cascade cherche ses tables
    // dans `pg_constraint` (branche ① : « toute table portant une clef
    // étrangère vers baustellen et classée betrieb/gemischt »), et
    // `baustellen_loeschungen` est classée `betrieb` — le catalogue k1 classe
    // ainsi toute table qu'il ne nomme pas. Tant que la clef existait, le
    // geste effaçait donc les traces des suppressions PASSÉES du même
    // chantier. Sans la clef, la table sort de ce balayage : un seul geste
    // répare les deux.
    expect((await un("select klasse from public.tabellen_klassen where tabelle='baustellen_loeschungen'")).klasse)
      .toBe("betrieb");

    const { baustelleId, laufId } = await decor("P-FK-PROD-D");
    const laufAncien = await un("insert into public.baustellen_loeschlaeufe (wer, grund) values ('banc-fk-ancien','trace passee') returning id");
    await db.query(`insert into public.baustellen_loeschungen (lauf_id, baustelle_name, baustelle_id)
      values ($1, 'P-FK-PROD-D-AUTREFOIS', $2)`, [laufAncien.id, baustelleId]);

    await supprime("P-FK-PROD-D", laufId);

    expect((await un("select count(*)::int c from public.baustellen_loeschungen where lauf_id=$1", [laufAncien.id])).c,
      "la trace d'avant a survécu au geste").toBe(1);
    expect((await un("select count(*)::int c from public.baustellen_loeschungen where lauf_id=$1", [laufId])).c,
      "et la nouvelle s'est écrite").toBe(1);
  });
});
