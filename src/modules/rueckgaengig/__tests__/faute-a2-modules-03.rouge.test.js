// ============================================================
//  FAUTE-A2-modules-03 · 13.11.2026 (audit métier, 2e tour) — BANC ROUGE.
//
//  `dupRueckgaengig` (App.jsx) revérifie `nurLesen`, pas `monatSperrt`.
//  Or `delSchichtAusfuehren` redit la garde du mois clos « parce qu'entre le
//  clic et l'exécution la clôture a pu tomber » (S99). L'annulation arrive
//  jusqu'à 8 à 10 s plus tard : même raison. Si la clôture tombe entre-temps,
//  l'annulation réécrit un jour d'un mois clos.
//
//  App.jsx ne s'importe pas dans un banc : on lit sa source (comme faute-t29-1).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const zwischen = (von, bis) => {
  const a = APP.indexOf(von);
  const b = a < 0 ? -1 : APP.indexOf(bis, a + von.length);
  return a < 0 || b < 0 ? "" : APP.slice(a, b);
};
const loeschen = zwischen("const delSchichtAusfuehren=(bi,d)=>{", "const delSchicht=(bi,d)=>{");
const zurueck = zwischen("const dupRueckgaengig=()=>{", "const spurenOeffnen=");

describe("FAUTE-A2-modules-03 · l'annulation ne redit pas la garde du mois clos", () => {
  it("témoin : la suppression redit monatSperrt (S99)", () => {
    expect(loeschen).toContain("if(monatSperrt(d))return false;");
  });
  it("témoin : l'annulation existe et réécrit des Kästen", () => {
    expect(zurueck.length).toBeGreaterThan(200);
    expect(zurueck).toContain("updateWeek(e.wi,");
  });
  it("ROUGE : l'annulation redit la garde du mois clos AVANT d'écrire", () => {
    const garde = zurueck.search(/monatSperrt|rueckgaengigGesperrt\(/);
    const ecrit = zurueck.indexOf("updateWeek(e.wi,");
    expect(garde, "dupRueckgaengig réécrit sans redire monatSperrt").toBeGreaterThanOrEqual(0);
    expect(garde).toBeLessThan(ecrit);
  });
});
