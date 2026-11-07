// AUDIT calcul · C2 (ROUGE tant que le défaut existe).
// Règle de la maison (docs/LN-ABGLEICH/KONFORMITAET.md, « bereits übereinstimmend ») :
// « VMA 8 € je Baustellentag ≥ 8 h ». Le moteur (logic.js#berechneLohnMonat, nachweis.js ligne `vma:`)
// juge CHAQUE EINSATZ seul (`vmaTagesSatz(L.netMin)`) : deux Einsätze le même jour ne s'additionnent pas,
// et deux Einsätze ≥ 8 h le même jour versent DEUX VMA (un VMA est par jour civil, §9 Abs. 4a EStG).
import { describe, it, expect } from "vitest";
import { berechneLohnMonat } from "../../logic.js";
import { nachweisMonat } from "../../nachweis.js";
import { sdMit, schicht, NAME } from "./_audit-welt.js";

const MONAT = "2026-10";
const lohn = (es) => berechneLohnMonat({ einsaetze: es, sd: sdMit(), konfig: { nurBestaetigt: false }, monat: MONAT }).rows[0];

describe("C2 · le VMA se compte par JOUR de chantier, pas par Einsatz", () => {
  it("Di 06.10 : 06:00–11:00 + 12:00–17:00 = 10 h nettes le même jour → 1 VMA (8 €)", () => {
    const d = new Date(2026, 9, 6);
    const es = [schicht(d, "06:00", "11:00"), schicht(d, "12:00", "17:00", { baustelle: "BS-AUDIT-2" })];
    const L = lohn(es);
    expect(L.netMin, "600 minutes nettes ce jour-là").toBe(600);
    expect(L.vma, "Lohn-Monat : un Baustellentag ≥ 8 h").toBe(8);                         // ROUGE : 0
    const N = nachweisMonat({ monat: MONAT, name: NAME, sd: sdMit(), einsaetze: es });
    expect(N.lohnkosten.vma, "Nachweis : idem").toBe(8);                                   // ROUGE : 0
  });

  it("Mi 07.10 : 05:00–13:30 + 14:00–22:30 (2 × 8 h) → 1 VMA, pas 2", () => {
    const d = new Date(2026, 9, 7);
    const L = lohn([schicht(d, "05:00", "13:30"), schicht(d, "14:00", "22:30", { baustelle: "BS-AUDIT-2" })]);
    expect(L.vmaTage, "un jour civil").toBe(1);                                              // ROUGE : 2
    expect(L.vma).toBe(8);                                                                   // ROUGE : 16
  });
});
