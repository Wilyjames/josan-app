// C2-PATCHS-SQL (compte 2, 19.12.2026) — correctif F40 S1 côté JS : speicher.js refuse le motif d'absence sous « grund »
// (relecture RELECTURE-C1-POSE-M.md B6, « attendu » devenu `it`), et laisse passer un dossier réel. Données inventées.
import { describe, it, expect } from "vitest";
import { zumSpeichern, verboteneSchluessel } from "../speicher.js";

const d = (quellen, ergebnis = {}) => ({ id: "ent-00112233aabbccdd", mandat: { objekt: "Baustelle B-7" },
  varianten: [{ id: "var-a", name: "A", ergebnis }], ausgang: { quellen } });

describe("F40 S1 · speicher.js — « grund » d'une absence", () => {
  it("attendu de la relecture (B6) : refusé (« Lohn, Abwesenheitsgrund oder Wohnort ist tabu »)", () => {
    const z = zumSpeichern(d({ abwesenheit: { "anna-a": { grund: "Krankheit" } } }));
    expect(z).toEqual({ ok: false, fehler: "Lohn, Abwesenheitsgrund oder Wohnort ist tabu" });
  });
  it("refusé aussi à côté de « abwesend » et sous « abwesenheiten_… »", () => {
    expect(verboteneSchluessel({ p: [{ abwesend: true, grund: "x" }] }, false)).toBe(true);
    expect(verboteneSchluessel({ abwesenheiten_kw51: { a: { ausfallgrund: "x" } } }, false)).toBe(true);
  });
  it("non-régression : source « Abwesenheiten » : gelesen et explication « grund » d'une option restent permises", () => {
    const z = zumSpeichern(d({ Abwesenheiten: "gelesen", Wochenplan: "gelesen" }, { ok: false, grund: "R-B: nicht zulässig" }));
    expect(z.ok).toBe(true);
    expect(z.zeile.p_diagnose.quellen).toEqual({ Abwesenheiten: "gelesen", Wochenplan: "gelesen" });
  });
});
