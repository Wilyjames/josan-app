// ============================================================
//  BUGS-947 / L10 · S129-4 — UNE CASE VIDE S'ECRIVAIT « 0 KM », AVEC UNE
//  LAGE REELLE, ET PLUS RIEN NE LA RECALCULAIT.
//
//  Le fait : `distanzEintrag` ne refusait que `null` et `NaN`. Or `+""` vaut
//  0, `+" "` vaut 0, `+false` vaut 0, `+[]` vaut 0 : tous finissaient a
//  `km: 0` AVEC la `lage` passee par l'appelant — donc une case que
//  `matrixLesen` tient pour mesuree et que la file ne redemande plus. Le
//  commentaire de `matrixLesen`, vingt lignes plus bas, dit pourtant :
//  « Jamais zero. Un zero voudrait dire que le chantier est a la porte — et
//  il se multiplierait par un tarif kilometrique sans que personne ne le
//  voie. »
// ============================================================
import { describe, it, expect } from "vitest";
import { distanzEintrag, LAGE } from "../../../modules/einsatzsteuerung/logic.js";

describe("S129-4 · zero kilometre est une affirmation", () => {
  it("tout ce qui n'est pas une distance rend `km: null` et `unbekannt`", () => {
    for (const km of ["", "   ", false, true, [], null, undefined, "abc", {}, NaN, Infinity]) {
      const e = distanzEintrag({ km, lage: LAGE.GEMESSEN });
      expect(e.km, String(km)).toBeNull();
      expect(e.lage, String(km)).toBe(LAGE.UNBEKANNT);
    }
  });

  it("un vrai zero, lui, reste ecrit — c'est une mesure", () => {
    const e = distanzEintrag({ km: 0, lage: LAGE.GEMESSEN });
    expect(e.km).toBe(0);
    expect(e.lage).toBe(LAGE.GEMESSEN);
  });

  it("une distance, nombre ou chaine, garde sa valeur arrondie au dixieme", () => {
    expect(distanzEintrag({ km: 12.34, lage: LAGE.GEMESSEN }).km).toBe(12.3);
    expect(distanzEintrag({ km: "12.36", lage: LAGE.GEMESSEN }).km).toBe(12.4);
    expect(distanzEintrag({ km: " 7 ", lage: LAGE.BERECHNET }).km).toBe(7);
    expect(distanzEintrag({ km: "7", lage: LAGE.BERECHNET }).lage).toBe(LAGE.BERECHNET);
  });

  it("l'aller-retour sans perte : les champs facultatifs ne paraissent pas", () => {
    const e = distanzEintrag({ km: 10, lage: LAGE.GEMESSEN, quelle: "route", am: "2026-06-02" });
    expect(e).toEqual({ km: 10, lage: LAGE.GEMESSEN, quelle: "route", am: "2026-06-02" });
  });

  it("le motif et le definitif traversent toujours", () => {
    const e = distanzEintrag({ km: "", lage: LAGE.GEMESSEN, grund: "netz", endgueltig: true });
    expect(e).toMatchObject({ km: null, lage: LAGE.UNBEKANNT, grund: "netz", endgueltig: true });
  });
});
