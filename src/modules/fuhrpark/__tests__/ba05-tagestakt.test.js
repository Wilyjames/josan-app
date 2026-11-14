// ============================================================
//  BA-05 F-03 (NON COUVERT n°5 de M2.audit-flotte) — LES CLOCHES DU FUHRPARK
//  CHANGENT DE JOUR. `bedarfWochen()` était mémorisé sans dépendance de date
//  (bedarfGlocke.js) et FuhrparkWaechter ne recalculait ses paliers TÜV que
//  sur un changement de données : un onglet resté ouvert le dimanche soir
//  gardait la semaine passée, et un TÜV qui expire à minuit ne sonnait pas.
//  `useBerlinTag` rend le jour de Berlin et se réveille à minuit (Berlin).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { msBisBerlinMitternacht } from "../tagesTakt.js";

describe("BA-05 F-03 · le jour de Berlin bat à minuit", () => {
  it("le réveil tombe à minuit de Berlin (hiver UTC+1, été UTC+2)", () => {
    expect(msBisBerlinMitternacht(new Date("2026-11-11T22:30:00Z"))).toBe(30 * 60000 + 1000);   // 23:30 Berlin → 00:00 (+1 s de marge)
    expect(msBisBerlinMitternacht(new Date("2026-07-01T21:59:00Z"))).toBe(60000 + 1000);         // 23:59 Berlin (été)
  });
  it("jamais moins d'une seconde, jamais plus d'un jour + marge", () => {
    const x = msBisBerlinMitternacht(new Date("2026-11-11T23:00:00Z"));
    expect(x).toBeGreaterThanOrEqual(1000);
    expect(x).toBeLessThanOrEqual(25 * 3600000 + 1000);
  });
  it("les deux cloches dépendent du jour", () => {
    const g = readFileSync("src/modules/fuhrpark/bedarfGlocke.js", "utf8");
    expect(g).toMatch(/const tag = useBerlinTag\(\);/);
    expect(g).toMatch(/montage: bedarfWochen\(new Date\(`\$\{tag\}T12:00:00`\)\)/);
    expect(g).toMatch(/\[an, geladen, data, mitarbeiter, fahrzeuge, zuordnungen, fuehrerscheine, tag\]/);
    const w = readFileSync("src/modules/fuhrpark/components/FuhrparkWaechter.jsx", "utf8");
    expect(w).toMatch(/\}, \[fp\.fahrzeuge, fp\.protokolle, fp\.geladen, tag\]\);/);
  });
});
