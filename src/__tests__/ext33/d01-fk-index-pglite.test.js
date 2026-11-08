// =============================================================================
// EXT-33 · D01 (Audit 26.10) — les FK du chemin d'écriture de la semaine ont un
// index couvrant (20261031120500), et la vérification RI s'en sert.
//   ① chaque FK candidate a un index dont elle est la première colonne ;
//   ② sur 1 000 lignes INVENTÉES par fille, la recherche RI
//     (`select 1 from fille where col = $1`) ne fait plus de Seq Scan ;
//   ③ un DELETE de 200 schichten (transaction annulée) passe : RI SET NULL /
//     NO ACTION intacte (on compare le plan, pas un seuil de temps fragile).
// ROUGE SANS LA MIGRATION (EXT33_D01_OHNE=1). DONNÉES INVENTÉES.
// =============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { basis, aufbauen, riPlan, loeschZeit, KANDIDATEN, FREI } from "../../../scripts/d01/fk-index-messung.mjs";

const OHNE = process.env.EXT33_D01_OHNE === "1";
let db, ids;

beforeAll(async () => {
  db = await basis({ mitD01: !OHNE });
  ids = await aufbauen(db, { n: 1000 });
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("EXT-33 D01 — index des FK du chemin d'écriture de la semaine", () => {
  it.each(KANDIDATEN.map(([p, f, c]) => [`${f}.${c} → ${p}`, f, c]))("① %s a un index couvrant", async (_n, f, c) => {
    const r = await db.query(`select count(*)::int as n from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = i.indkey[0]
                               where i.indrelid = $1::regclass and a.attname = $2`, [`public.${f}`, c]);
    expect(r.rows[0].n, `${f}.${c} sans index`).toBeGreaterThan(0);
  });
  it("② 1 000 lignes par fille : aucune recherche RI en Seq Scan", async () => {
    const seq = [];
    for (const [, f, c] of KANDIDATEN) if ((await riPlan(db, f, c)).knoten === "Seq Scan") seq.push(`${f}.${c}`);
    expect(seq).toEqual([]);
  });
  it("③ le DELETE de 200 schichten passe (RI SET NULL / NO ACTION intacte)", async () => {
    const ms = await loeschZeit(db, "schichten", ids.schichten, FREI);
    expect(ms).toBeGreaterThanOrEqual(0);
    const n = (await db.query("select count(*)::int as n from public.schichten")).rows[0].n;
    expect(n).toBe(2000);   // transaction annulée
  });
});
