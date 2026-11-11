// ============================================================
//  11.11.2026 · MOD-DATEIEN — AUDIT DU DOMAINE `dateien`.
//  Un banc de COMPORTEMENT par faute corrigée ; chacun était rouge sur la
//  tête du train 27+28 (f5d1a3d6f2). Mondes inventés, aucun nom réel.
// ============================================================
import { describe, it, expect } from "vitest";
import { qualitaet } from "../qualitaet.js";

describe("③ la qualité : ce qui n'est pas un nombre n'est pas une mesure", () => {
  it("une rotation illisible ne déclare pas le document « in Ordnung »", () => {
    const q = qualitaet({ drehung: "abc" });
    expect(q.geprueft).toBe(false);
    expect(q.text).toBe("nicht geprüft");
  });
  it("une confiance OCR illisible ou blanche ne compte pas non plus", () => {
    expect(qualitaet({ ocrSicherheit: "abc" }).stufe).toBe("ungeprueft");
    expect(qualitaet({ ocrSicherheit: "  " }).maengel, "un blanc n'est pas « 0 % sicher »").toEqual([]);
    expect(qualitaet({ ocrSicherheit: "  " }).stufe).toBe("ungeprueft");
  });
  it("les vraies mesures gardent leur verdict", () => {
    expect(qualitaet({ drehung: 0 }).stufe).toBe("gut");
    expect(qualitaet({ drehung: "90" }).maengel.map((m) => m.art)).toEqual(["gedreht"]);
    expect(qualitaet({ ocrSicherheit: 0 }).maengel.map((m) => m.art)).toEqual(["ocr_unsicher"]);
    expect(qualitaet({ ocrSicherheit: "0.9" }).stufe).toBe("gut");
    expect(qualitaet({}).stufe).toBe("ungeprueft");
  });
});
