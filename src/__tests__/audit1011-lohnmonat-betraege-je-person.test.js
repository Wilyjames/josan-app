// ============================================================
//  AUDIT 10.11.2026 · ÉCRANS M1 — le QM lisait le salaire par personne dans
//  « Lohn-Monat » (Bertil 150,00 €, Dorian 931,06 € …) sous le bandeau 🔒
//  « diese Ansicht zeigt sie Ihnen nicht ». La règle est déjà écrite
//  (LOHN_JE_PERSON = Admin, GF, Lohn ; `siehtLohnJePerson`) : l'écran la suit.
//  Aucun droit retiré. ROUGE sur b3166c1009.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { siehtLohnJePerson } from "../lib/roles.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const VIEW = APP.slice(APP.indexOf("function LohnMonatView("), APP.indexOf("\nfunction ", APP.indexOf("function LohnMonatView(") + 10));

describe("Écrans M1 · Lohn-Monat : les montants par personne suivent LOHN_JE_PERSON", () => {
  it("① la règle : Admin, GF, Lohn oui — QM, EL, Verwaltung non", () => {
    for (const r of ["master", "chefin", "lohn"]) expect(siehtLohnJePerson(r), r).toBe(true);
    for (const r of ["qm", "einsatzleiter", "verwaltung", "teamleiter", "statistiker"]) expect(siehtLohnJePerson(r), r).toBe(false);
  });
  it("② la vue lit la règle, et son formateur d'euros se tait sans elle", () => {
    expect(VIEW).toContain("const geldSicht=siehtLohnJePerson(drole);");
    expect(VIEW).toContain('const euro=geldSicht?euroTausend:()=>"—";');
    expect(VIEW.match(/euroTausend\(/g), "aucun euro ne contourne la garde").toBeNull();
  });
  it("③ la Lohnabrechnung PDF (montants par personne) : grisée avec un motif", () => {
    expect(VIEW).toMatch(/disabled=\{!geldSicht\} title=\{geldSicht\?undefined:tt\("Beträge je Person nur für Lohn, Geschäftsführung und Administrator"\)\}/);
  });
});
