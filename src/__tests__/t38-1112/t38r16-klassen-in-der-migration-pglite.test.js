// ============================================================================
//  T38/R16 · LA CLASSE DANS LA MIGRATION DE LA TABLE (A.mig 13.11 …37w5 ; règle du propriétaire ; garde
//  feld-merge-klassen-104000). DONNÉES INVENTÉES.
//  audit_kette naît en 431110, pruefer_zugang en 431120. Leur classe n'arrivait qu'en 432340 : entre les deux,
//  tout ce qui va de 431130 à 432330 passait avec deux tables SANS classe (le cas que lot-D a fait exclure aux
//  trains 31 et 32). Désormais chaque migration porte la ligne de sa table (system, upsert).
//  ① juste après 431110 : audit_kette = system, aucune table sans classe ;
//  ② juste après 431120 : pruefer_zugang = system, aucune table sans classe ;
//  ③ à la fin (toutes les migrations) : les deux en system, aucune table sans classe ;
//  ④ chacune des deux migrations porte elle-même l'insert dans tabellen_klassen.
//  Requête « sans classe » : celle de feld-merge-klassen-104000 (r/p, sans partitions).
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, MIG, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const R10 = "20261112431110_m2_t38_r10_audit_kette.sql";
const R16 = "20261112431120_m2_t38_r16_pruefer_zugang.sql";
let db;
const zustand = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ohneKlasse = async () => (await q(`select c.relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
    and not exists (select 1 from public.tabellen_klassen k where k.tabelle = c.relname) order by 1`)).map((r) => r.t);
const klasse = async (t) => (await q("select klasse from public.tabellen_klassen where tabelle = $1", [t]))[0]?.klasse ?? null;
const ohneVorher = async () => new Set(await ohneKlasse());

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  let vorR10 = new Set();
  for (const f of migrationsListe()) {
    if (f === R10 || f === R16) vorR10 = await ohneVorher();
    await spielen(db, f);
    if (f === R10) zustand.r10 = { klasse: await klasse("audit_kette"), neu: (await ohneKlasse()).filter((t) => !vorR10.has(t)) };
    if (f === R16) zustand.r16 = { klasse: await klasse("pruefer_zugang"), neu: (await ohneKlasse()).filter((t) => !vorR10.has(t)) };
  }
  zustand.ende = { audit_kette: await klasse("audit_kette"), pruefer_zugang: await klasse("pruefer_zugang"), ohne: await ohneKlasse() };
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("T38/R16 · chaque table naît avec sa classe", () => {
  it("① juste après 431110 : audit_kette = system, et 431110 ne laisse aucune table sans classe", () => {
    expect(zustand.r10).toEqual({ klasse: "system", neu: [] });
  });
  it("② juste après 431120 : pruefer_zugang = system, et 431120 ne laisse aucune table sans classe", () => {
    expect(zustand.r16).toEqual({ klasse: "system", neu: [] });
  });
  it("③ à la fin : les deux en system, aucune table sans classe", () => {
    expect(zustand.ende).toEqual({ audit_kette: "system", pruefer_zugang: "system", ohne: [] });
  });
  it("④ la ligne de classe est DANS la migration de la table", () => {
    for (const [f, t] of [[R10, "audit_kette"], [R16, "pruefer_zugang"]]) {
      const text = fs.readFileSync(path.join(MIG, f), "utf8");
      expect(text, f).toMatch(new RegExp(`insert into public\\.tabellen_klassen[^;]*'${t}', 'system'`));
    }
  });
});
