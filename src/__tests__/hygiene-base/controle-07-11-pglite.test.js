// ============================================================
//  HYGIÈNE BASE · LA REQUÊTE DE CONTRÔLE DU 07.11 (après la pose du 06.11 19:49Z),
//  scripts/v10/hygiene-base/controle/CONTROLE-07-11.json, jouée contre un monde
//  PGlite migré (les cinq fichiers compris) :
//   · chaque requête passe dans une transaction READ ONLY (lecture seule prouvée) ;
//   · K1 lit l'état voulu par 150330 : 1 seul déclencheur d'instruction, 0 transition,
//     trg_39z par instruction, les 3 trg_39 de marquage par ligne avec WHEN ;
//   · K1 est ROUGE sur le monde d'avant (les 3 anciens déclencheurs, rejoués) ;
//   · K2 lit le compteur, K3 à K5 rendent une ligne (pg_stat_statements simulé :
//     PGlite ne l'a pas) ; K4 ne compte que les écritures de app_state.
//  Comptes seulement : aucune clé, aucun nom, aucun texte de requête n'est rendu.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_STANDARDRECHTE } from "../../../scripts/lib/migrations-bootstrap.mjs";
import { DECOR, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const Q = JSON.parse(fs.readFileSync("scripts/v10/hygiene-base/controle/CONTROLE-07-11.json", "utf8"));
let db;
const lesen = async (q) => {
  await db.exec("begin read only");
  try { return (await db.query(q)).rows; } finally { await db.exec("rollback"); }
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(`create schema if not exists extensions;
    create table extensions.pg_stat_statements (dbid oid, query text, calls bigint, temp_blks_written bigint, total_exec_time double precision);
    create table extensions.pg_stat_statements_info (stats_reset timestamptz);
    insert into extensions.pg_stat_statements_info values (now() - interval '15 days');
    insert into extensions.pg_stat_statements
      select oid, q, c, t, 10 from pg_database, (values
        ('WITH pgrst_source AS (SELECT 1) INSERT INTO "public"."app_state"(key, value) SELECT 1', 100::bigint, 400::bigint),
        ('update public.app_state set value = $1 where key = $2', 10, 0),
        ('select * from public.app_state where key = $1', 900, 0),
        ('insert into public.app_state_verlauf (key) values ($1)', 5, 77)) v(q, c, t)
      where datname = current_database();
    insert into public.app_state (key, value) values ('state:eventlog_tag_2026-11-06', '[]') on conflict (key) do update set value = excluded.value;`);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("contrôle du 07.11 · lecture seule, comptes seulement", () => {
  it("les cinq requêtes passent en READ ONLY et rendent une ligne", async () => {
    expect(Object.keys(Q)).toEqual(["K1_declencheurs_app_state", "K2_compteur_journal", "K3_temp_base", "K4_temp_ecritures_app_state", "K5_fonctions_du_compteur"]);
    for (const [nom, q] of Object.entries(Q)) {
      expect(q.trim().toLowerCase().startsWith("select"), nom).toBe(true);
      expect(await lesen(q), nom).toHaveLength(1);
    }
  });

  it("K1 lit l'état de 150330", async () => {
    const [k] = await lesen(Q.K1_declencheurs_app_state);
    expect(Number(k.par_instruction)).toBe(1);
    expect(Number(k.avec_transition)).toBe(0);
    expect(Number(k.c_nach_instruction)).toBe(1);
    expect(Number(k.c_marquage_ligne)).toBe(3);
    expect(Number(k.desactives)).toBe(0);
  });

  it("K2 lit le compteur posé par le serveur ; K4 ne compte que les écritures de app_state", async () => {
    const [k2] = await lesen(Q.K2_compteur_journal);
    expect(Number(k2.stand_n)).toBe(1);
    expect(k2.stand_server).toBe("true");
    expect(Number(k2.tranches_vives_n)).toBeGreaterThan(0);
    const [k4] = await lesen(Q.K4_temp_ecritures_app_state);
    expect(Number(k4.requetes)).toBe(2);
    expect(Number(k4.appels)).toBe(110);
    expect(Number(k4.blocs_temp_ecrits)).toBe(400);
    expect(Object.keys(k4)).not.toContain("query");
  });

  it("K1 est ROUGE sur le monde d'avant (les 3 déclencheurs d'instruction avec transition)", async () => {
    await db.exec(`drop trigger trg_39z_eventlog_stand_nach on public.app_state;
      drop trigger trg_39_eventlog_stand_neu on public.app_state;
      drop trigger trg_39_eventlog_stand_upd on public.app_state;
      drop trigger trg_39_eventlog_stand_weg on public.app_state;
      create trigger trg_39_eventlog_stand_neu after insert on public.app_state referencing new table as neu for each statement execute function public.eventlog_stand_nachfuehren();
      create trigger trg_39_eventlog_stand_upd after update on public.app_state referencing new table as neu for each statement execute function public.eventlog_stand_nachfuehren();
      create trigger trg_39_eventlog_stand_weg after delete on public.app_state referencing old table as alt for each statement execute function public.eventlog_stand_nachfuehren();`);
    const [k] = await lesen(Q.K1_declencheurs_app_state);
    expect(Number(k.avec_transition)).toBe(3);
    expect(Number(k.par_instruction)).toBe(3);
    expect(Number(k.c_nach_instruction)).toBe(0);
    expect(Number(k.c_marquage_ligne)).toBe(0);
  });
});
