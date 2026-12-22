// ============================================================
//  PLANSPIEL · KONZEPT P3 — host/lernen1221.js, branchements (spaet.js, ville). INVENTÉ.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { lernenAnlegen, reihenAusQ, LERNEN_SCHALTER } from "../lernen1221.js";

describe("hôte P3", () => {
  it("clé AUS : rien n'est posé", () => {
    const app = { a: 1 };
    lernenAnlegen(app, { an: () => false });
    expect("lernen" in app).toBe(false); expect(Object.keys(app)).toEqual(["a"]);
  });
  it("clé AN : non énumérable ; sans historique ni Einsatzzusagen → « nicht gelesen » / « aus »", () => {
    const app = { a: 1, _q: {}, _heute: "2026-12-16" };
    lernenAnlegen(app, { an: () => true });
    expect(Object.keys(app)).toEqual(["a", "_q", "_heute"]);
    expect(app.lernen.historie.gelesen).toBe(false); expect(app.lernen.einsatzzusagen).toBe("aus");
  });
  it("l'historique DÉJÀ lu par la ville (leitstand.historie.zeilen) → séries par Bahnhof ; vide → null", () => {
    expect(reihenAusQ({})).toBe(null);
    expect(reihenAusQ({ leitstand: { historie: { zeilen: [] } } })).toBe(null);
    const r = reihenAusQ({ leitstand: { historie: { zeilen: [{ montag: "2026-12-07", glied: 1, stunden: 100 }, { montag: "2026-12-07", glied: 3, stunden: 80 }] } } });
    expect(r[3][0]).toMatchObject({ montag: "2026-12-07", wert: 0.8 });
    const app = { _q: { leitstand: { historie: { zeilen: [{ montag: "2026-12-07", glied: 1, stunden: 100 }] } } }, _heute: "2026-12-16" };
    lernenAnlegen(app, { an: () => true });
    expect(app.lernen.historie.gelesen).toBe(true); expect(app.lernen.historie.wochen).toBe(1);
  });
  it("aucune écriture ; branché dans spaet.js par alias (les lignes épinglées intactes) ; la ville générée porte P3", () => {
    expect(LERNEN_SCHALTER).toBe("planspiel:konzept_lernen_1221");
    for (const f of ["../lernen1221.js", "../../lesen/lernen1221.js"]) expect(fs.readFileSync(new URL(f, import.meta.url), "utf8")).not.toMatch(/supabase|\.rpc\(|\binsert\b|\bupsert\b|\bupdate\(/);
    const sp = fs.readFileSync(new URL("../spaet.js", import.meta.url), "utf8");
    expect(sp).toMatch(/const entscheidungAnlegen = \(app\) => (?:zeitKonzeptAnlegen\()?lernenAnlegen\(entscheidung0\(app\)\)/);   // P4 (planspiel:konzept_zeit_1221) enveloppe P3
    expect(sp).toMatch(/const engagementAnlegen = \(app\) => entscheidungAnlegen\(engagement0\(app\)\)/);
    expect(sp).toMatch(/datenLaden0\(engagementAnlegen\(flussAnlegen\(app\)\), \.\.\.r\)/);
    expect(sp.trimEnd().split("\n")).toHaveLength(7);
    const gen = fs.readFileSync(new URL("../planspiel.gen.js", import.meta.url), "utf8");
    expect(gen).toMatch(/KONZEPT P3 \(clé planspiel:konzept_lernen_1221\)/);
    const ville = fs.readFileSync(new URL("../../../../../docs/planspiel-1215/plan/p9-lernen.js", import.meta.url), "utf8");
    expect(ville).not.toMatch(/<select/); expect(ville.replace(/\b1px\b/g, "")).not.toMatch(/\dpx/);
  });
});
