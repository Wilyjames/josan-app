// A3-app-T5-02 (audit métier, 13.11) — LE FUNKTIONSZUSATZ « AUSGANGSWERT » RÉÉCRIT LES MOIS CLOS.
// Lohn › Stundenlöhne › « FUNKTIONSZUSATZ (€/H) — AUSGANGSWERT » : setZusatz écrit
// sd.funktionsZusaetze directement (setStammdaten), sans date d'effet ni verrou de mois.
// sdAm/funktionsZusaetzeAm (konditionen.js) rendent cette base pour tout jour antérieur à la
// première version datée « zusatz_global » : un mois déjà clos et payé se recalcule avec le
// nouveau supplément (Lohn-Monat, CSV, DATEV). Le Grundlohn et le Zusatz individuel passent,
// eux, par stundenlohnAlteTabelle (17-H1) ; la décision 46 exige la même chose pour le Zusatz global.
// Rouge sur ee18 ; vert quand setZusatz passe par une porte datée / gardée par le mois clos.
import { describe, it, expect } from "vitest";
import { quelle } from "../../_quelle.js";

function setZusatzKoerper() {
  const src = quelle();
  const f = src.indexOf("function LohnSaetze(");
  expect(f).toBeGreaterThan(0);
  const a = src.indexOf("const setZusatz=", f);
  expect(a).toBeGreaterThan(f);
  const b = src.indexOf("const setMa=", a);
  // le code seul : les commentaires (« konditionen.js » du P059-3) ne sont pas une garde
  return src.slice(a, b > a ? b : a + 2000).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
}

describe("A3-app-T5-02 · Zusatz global sans rétroaction sur un mois clos", () => {
  it("setZusatz passe par une garde de mois clos / une kondition datée", () => {
    const k = setZusatzKoerper();
    expect(/stundenlohnAlteTabelle|konditionenSetzen|kondition\w*\(|geschlossen|abschluss|Monatssperre|gueltigAb/i.test(k),
      "le Ausgangswert d'un code doit suivre 17-H1 (pas d'écriture rétroactive sur un mois clos)").toBe(true);
  });
});
