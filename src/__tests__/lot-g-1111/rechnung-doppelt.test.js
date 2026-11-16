// ============================================================
//  LOT G 3, annexe (11.11.2026) — la même facture manuelle saisie deux fois.
//  Fonction pure lib/rechnungDoppelt.js (le branchement dans legacy/App.jsx
//  appartient au lot qui tient ce fichier). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { rechnungSchonErfasst, rechnungDoppeltText } from "../../lib/rechnungDoppelt.js";

const DA = [
  { id: "r1", nr: "RE-2026-0412", anr: "A-7001", baustelle: "Gleis 4 Nord", betrag: 1200, datum: "2026-11-10", von: "2026-11-03", bis: "2026-11-09" },
  { id: "r2", nr: "", anr: "A-7002", baustelle: "Weiche Süd", betrag: 350.5, datum: "2026-11-10", von: "2026-11-03", bis: "2026-11-09" },
];
describe("LOT G 3 · facture manuelle : la même n'est reconnue qu'une fois", () => {
  it("même numéro, même chantier (casse et espaces ignorés) : c'est elle", () => {
    expect(rechnungSchonErfasst(DA, { nr: " re-2026-0412 ", baustelle: "gleis 4  nord", betrag: 999 })).toBe(DA[0]);
    expect(rechnungSchonErfasst(DA, { nr: "RE-2026-0412", anr: "A-7001", baustelle: "autre nom" })).toBe(DA[0]);
  });
  it("même numéro sur un AUTRE chantier : une facture peut porter sur deux chantiers, ce n'est pas un doublon", () => {
    expect(rechnungSchonErfasst(DA, { nr: "RE-2026-0412", anr: "A-9999", baustelle: "Brücke Ost" })).toBe(null);
  });
  it("autre numéro sur le même chantier : pas un doublon", () => {
    expect(rechnungSchonErfasst(DA, { nr: "RE-2026-0413", baustelle: "Gleis 4 Nord" })).toBe(null);
  });
  it("sans numéro : même chantier, même montant, même période, même jour — le second clic", () => {
    const neu = { nr: "", baustelle: "Weiche Süd", betrag: 350.5, datum: "2026-11-10", von: "2026-11-03", bis: "2026-11-09" };
    expect(rechnungSchonErfasst(DA, neu)).toBe(DA[1]);
    expect(rechnungSchonErfasst(DA, { ...neu, betrag: 350.49 })).toBe(null);
    expect(rechnungSchonErfasst(DA, { ...neu, datum: "2026-11-11" }), "un autre jour : une autre facture").toBe(null);
    expect(rechnungSchonErfasst(DA, { ...neu, bis: "2026-11-16" })).toBe(null);
  });
  it("liste vide, entrée vide, lignes abîmées : null, jamais d'exception", () => {
    expect(rechnungSchonErfasst(null, { nr: "x", baustelle: "y" })).toBe(null);
    expect(rechnungSchonErfasst([null, undefined, {}], { nr: "x", baustelle: "y" })).toBe(null);
    expect(rechnungSchonErfasst(DA, null)).toBe(null);
    expect(rechnungSchonErfasst(DA, { nr: "RE-2026-0412" }), "sans chantier ni A-Nummer on ne devine pas").toBe(null);
  });
  it("la phrase nomme le numéro quand il y en a un", () => {
    expect(rechnungDoppeltText(DA[0])).toBe("Rechnung RE-2026-0412 ist für diese Baustelle schon erfasst — nicht doppelt gespeichert");
    expect(rechnungDoppeltText(DA[1])).toContain("heute schon erfasst");
  });
});
