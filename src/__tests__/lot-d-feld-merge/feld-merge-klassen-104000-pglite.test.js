// ============================================================
//  LOT D · FELD-MERGE — die Klassen der zwei neuen Tabellen stehen IN 20261111104000.
//  Warum : train 31 (81641884aa) und train 32 (d1098b19e0) haben lot-d ausgeschlossen, weil
//  kv_feld_merge_regeln / kv_feld_merge_hinweise ohne Zeile in tabellen_klassen waren (wache1 ①).
//  Entscheid des Inhabers : die Klassen gehören in DIESELBE Migration wie die Tabellen.
//   ① vor 104000 : keine Tabelle, keine Klasse
//   ② NUR 104000 gespielt : beide Tabellen da, regeln = referenz, hinweise = betrieb,
//      und keine Tabelle in public ohne Klasse (Abfrage wie scripts/v10/balayage/schema-vergleich.mjs : r/p, ohne Partitionen)
//   ③ 104100 + 104200 danach, und 104000 ein zweites Mal : nichts verloren, nichts doppelt
//   ④ der Text : die Klassen-Zeilen stehen in 104000, nicht in 104100 / 104200
//  Alle Daten erfunden.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../team-t2k/_welt.js";
import { MIG as MIG_DIR, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const KERN = "20261111104000_lot_d_feld_merge_kern.sql";
const MIG = [KERN, "20261111104100_lot_d_feld_merge_regeln.sql", "20261111104200_lot_d_feld_merge_waechter_neutral.sql"];
const TAB = ["kv_feld_merge_hinweise", "kv_feld_merge_regeln"];
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const klassen = () => q("select tabelle, klasse from public.tabellen_klassen where tabelle = any($1::text[]) order by tabelle", [TAB]);
const tabellen = async () => (await q("select table_name t from information_schema.tables where table_schema = 'public' and table_name = any($1::text[]) order by 1", [TAB])).map((r) => r.t);
const ohneKlasse = async () => (await q(`select c.relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
    and not exists (select 1 from public.tabellen_klassen k where k.tabelle = c.relname) order by 1`)).map((r) => r.t);

beforeAll(async () => {
  for (const m of MIG) expect(migrationsListe()).toContain(m);
  db = await weltAufbauen({ ohne: MIG });
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("LOT D : die Klassen sind IN 104000", () => {
  it("① vor 104000 : keine der zwei Tabellen, keine Klasse, und die Welt selbst ist vollständig klassiert", async () => {
    expect(await tabellen()).toEqual([]);
    expect(await klassen()).toEqual([]);
    expect(await ohneKlasse()).toEqual([]);
  });

  it("② NUR 104000 : beide Tabellen, regeln = referenz, hinweise = betrieb, keine Tabelle ohne Klasse", async () => {
    await spielen(db, KERN);
    expect(await tabellen()).toEqual(TAB);
    expect(await klassen()).toEqual([
      { tabelle: "kv_feld_merge_hinweise", klasse: "betrieb" },
      { tabelle: "kv_feld_merge_regeln", klasse: "referenz" },
    ]);
    expect(await ohneKlasse()).toEqual([]);
  }, 120_000);

  it("③ 104100 + 104200 danach, 104000 ein zweites Mal : dieselben zwei Klassen, keine Tabelle ohne Klasse", async () => {
    for (const m of MIG.slice(1)) await spielen(db, m);
    await spielen(db, KERN);
    expect(await klassen()).toEqual([
      { tabelle: "kv_feld_merge_hinweise", klasse: "betrieb" },
      { tabelle: "kv_feld_merge_regeln", klasse: "referenz" },
    ]);
    expect((await q("select count(*)::int n from public.tabellen_klassen where tabelle = any($1::text[])", [TAB]))[0].n).toBe(2);
    expect(await ohneKlasse()).toEqual([]);
  }, 120_000);

  it("④ der Text : jede Tabelle von 104000 hat ihre Klassen-Zeile in 104000 selbst ; 104100 / 104200 schaffen keine Tabelle", () => {
    const text = (f) => fs.readFileSync(path.join(MIG_DIR, f), "utf8");
    const kern = text(KERN);
    for (const t of TAB) {
      expect(kern).toMatch(new RegExp(`create table if not exists public\\.${t}\\b`));
      expect(kern).toMatch(new RegExp(`insert into public\\.tabellen_klassen[^;]*'${t}'`));
    }
    for (const f of MIG.slice(1)) expect(text(f)).not.toMatch(/create table/i);
  });
});
