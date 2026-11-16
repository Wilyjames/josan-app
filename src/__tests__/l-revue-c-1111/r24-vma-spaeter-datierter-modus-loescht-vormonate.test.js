// l-revue-c 11.11 : repris du banc rouge de M1.r24 (origin/m1/r24-1111, l4-vma-spaeter-datierter-modus-loescht-vormonate.rouge.test.js).
// ============================================================
//  M1.r24 · lot 4 (paie et montants) — src/lib/lohn.js:441 (`vmaRegelAm`).
//
//  Depuis LN-ABGLEICH (04.11.2026) le VMA se VERSE à partir du 01.09.2026 : 8,00 € par
//  jour dès 8 h nettes (« wie eine gespeicherte Version ab 01.09.2026 »). Le commentaire
//  de la ligne dit : « Eine eigene Version oder ein eigener Modus des Lohnmanagers,
//  SPÄTER datiert, gewinnt weiter ; ein Monat davor behält seinen Regime. »
//
//  Or la garde `!(gueltigAb&&gueltigAb>lnAb)` ne regarde pas si ce Modus daté est DÉJÀ
//  en vigueur le jour jugé : dès que le Lohnmanager pose « gültig ab 01.12.2026 »
//  (Lohn → Konditionen, champ « gültig ab » du VMA), le régime LN est abandonné pour
//  TOUS les jours — septembre, octobre et novembre retombent sur « hinweis » et leur
//  VMA n'est plus versé à la relecture (un mois payé se recalcule à la lecture).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { lohnRevueLibSetzen } from "../../lib/lohn.js";
// l-revue-c : c'est un calcul de PAIE → derrière `lohn_revue_lib` (AUS). Ce banc juge la position AN ;
// la position AUS (calcul d'aujourd'hui) est gardée par r24-vma-aus.test.js.
beforeAll(() => lohnRevueLibSetzen(true));
afterAll(() => lohnRevueLibSetzen(false));
import { vmaRegelAm, vmaTagesSatz } from "../../lib/lohn.js";

describe("vmaRegelAm — un Modus daté dans le futur ne change pas les mois d'avant", () => {
  it("contrôle : sans réglage propre, le 15.10.2026 verse 8,00 € (LN-ABGLEICH)", () => {
    const r = vmaRegelAm({}, "2026-10-15");
    expect(r.modus).toBe("auszahlung");
    expect(vmaTagesSatz(480, r)).toBe(8);
  });

  it("« nur als Hinweis » gültig ab 01.12.2026 : à partir du 01.12 il vaut…", () => {
    const sd = { vma: { modus: "hinweis", gueltigAb: "2026-12-01" } };
    expect(vmaRegelAm(sd, "2026-12-15").modus).toBe("hinweis");
  });

  it("… et le 15.10.2026, AVANT sa date d'effet, le VMA reste versé (8,00 €)", () => {
    const sd = { vma: { modus: "hinweis", gueltigAb: "2026-12-01" } };
    const r = vmaRegelAm(sd, "2026-10-15");
    expect(r.modus, "octobre garde le régime en vigueur en octobre").toBe("auszahlung");
    expect(vmaTagesSatz(480, r)).toBe(8);
  });

  it("même chose pour « auszahlen » re-daté au 01.12.2026 : octobre n'est pas coupé", () => {
    const sd = { vma: { modus: "auszahlung", satz: 8, gueltigAb: "2026-12-01" } };
    expect(vmaRegelAm(sd, "2026-10-15").modus).toBe("auszahlung");
  });
});
