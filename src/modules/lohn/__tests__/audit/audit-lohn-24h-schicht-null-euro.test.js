// AUDIT calcul · C3 / m5 — « 07:00–07:00 » vaut 0 h (lib/lohn.js#netMinutes : ArbZG, aucune garde de 24 h n'est
// légale, décision de l'audit du 25.07 — non rouverte). Le défaut retenu est le SILENCE : le Prüfassistent ne
// signalait aucune Schicht à 0 h. TRANCHÉ (B.paie, 06.11.2026) : la Schicht reste à 0 € et une anomalie « hoch »
// retient la clôture. L'assertion d'origine (payer 1 380 min) contredisait cette décision écrite au code.
import { describe, it, expect } from "vitest";
import { netMinutes, lohnVoll } from "../../../../lib/lohn.js";
import { berechneLohnMonat } from "../../logic.js";
import { lohnZeilenAus, lohnAnomalien, lohnBlocker } from "../../pruefassistent.js";
import { sdMit, schicht } from "./_audit-welt.js";

describe("C3 · une Schicht 07:00–07:00 : 0 €, et le Prüfassistent le dit", () => {
  it("Do 08.10.2026 07:00 → 07:00 : 0 min, 0 € (la décision ArbZG tient)", () => {
    const d = new Date(2026, 9, 8);
    expect(netMinutes("07:00", "07:00", d)).toBe(0);
    expect(lohnVoll(sdMit(), schicht(d, "07:00", "07:00"), d).grund).toBe(0);
  });
  it("l'anomalie « schicht_beginn_gleich_ende » (hoch) retient la clôture ; une Schicht normale non", () => {
    const sd = sdMit();
    const res = berechneLohnMonat({ einsaetze: [schicht(new Date(2026, 9, 8), "07:00", "07:00"), schicht(new Date(2026, 9, 9), "07:00", "15:00")],
      sd, konfig: { nurBestaetigt: false }, monat: "2026-10" });
    const an = lohnAnomalien(lohnZeilenAus({ res, sd }), null, null);
    const a = an.filter((x) => x.typ === "schicht_beginn_gleich_ende");
    expect(a).toHaveLength(1);
    expect(a[0].schwere).toBe("hoch");
    expect(a[0].text).toMatch(/^1 Schicht/);
    expect(lohnBlocker(res, an).anomalienHoch).toBeGreaterThanOrEqual(1);
    const ok = berechneLohnMonat({ einsaetze: [schicht(new Date(2026, 9, 9), "07:00", "15:00")], sd, konfig: { nurBestaetigt: false }, monat: "2026-10" });
    expect(lohnAnomalien(lohnZeilenAus({ res: ok, sd }), null, null).some((x) => x.typ === "schicht_beginn_gleich_ende")).toBe(false);
  });
});
