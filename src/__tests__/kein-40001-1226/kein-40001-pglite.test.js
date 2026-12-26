// MA-TELEFON (26.12.2026) — 20261226010400 et son inverse sur l'arbre ENTIER des migrations (PGlite) : dans la base vivante, aucune fonction de public
// ne lève 40001 ; les deux corps corrigés ne changent que de code ; droits intacts ; rejouable.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";
import { levees } from "./_levees.js";

const N = "20261226010400_kein_40001_1226", MIG = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const FN = ["public.geldwert_zurueck(bigint)", "public.ln_zeitraum_setzen(text, text, jsonb, jsonb)"];
let W; const q = async (sql, p) => (await W.query(sql, p)).rows;
const bild = async () => Object.fromEntries(await Promise.all(FN.map(async (f) => [f, (await q("select prosrc s, proacl::text a, prosecdef d, proconfig::text c from pg_proc where oid = $1::regprocedure", [f]))[0]])));
beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("20261226010400", () => {
  it("aucune fonction de public ne lève 40001 ; celles qui le nomment ne font que relancer un vrai conflit", async () => {
    const alle = await q("select p.proname n, p.prosrc s from pg_proc p join pg_namespace x on x.oid = p.pronamespace where x.nspname = 'public' and p.prosrc ~* '40001|serialization_failure'");
    expect(alle.filter((f) => levees(f.s)).map((f) => f.n)).toEqual([]);
    expect(alle.filter((f) => /40001/.test(f.s)).map((f) => f.n)).toEqual([]);
  });
  it("aller, retour, aller : seul le code change, les droits restent, deux fois sans effet", async () => {
    const neu = await bild(); for (const f of FN) expect(neu[f].s).toContain("errcode = 'PT409'");
    await W.exec(MIG); expect(await bild()).toEqual(neu);
    await W.exec(INV); await W.exec(INV); const alt = await bild();
    for (const f of FN) { expect(alt[f].s).toBe(neu[f].s.replace("errcode = 'PT409'", "errcode = '40001'")); expect({ ...alt[f], s: 0 }).toEqual({ ...neu[f], s: 0 }); }
    await W.exec(MIG); expect(await bild()).toEqual(neu);
  });
});
