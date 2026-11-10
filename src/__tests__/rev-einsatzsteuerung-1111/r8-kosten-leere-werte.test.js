// ============================================================
//  REVUE einsatzsteuerung 11.11 · R8 — UN CHAMP VIDE N'EST PAS UN ZÉRO,
//  `null` EXPLICITE NE FAIT PAS TOMBER, LE MOTIF NOMME LE MAILLON FAIBLE.
//
//  `Number("")` vaut 0 : un montant, des km ou une consommation laissés
//  vides devenaient 0 € « gemessen » et comptaient au total comme connus.
//  `lagen: null` (prognoseGegenRealitaet) et `versuche: null` (geoTakt)
//  levaient (le défaut ne couvre que `undefined`). Un Kraftstoff estimé à
//  cause de la DISTANCE donnait le motif de la consommation (souvent vide).
//  Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { posten, schichtKosten, kraftstoffKosten, prognoseGegenRealitaet, geoTakt, LAGE, GEO_ERGEBNIS } from "../../modules/einsatzsteuerung/logic.js";

describe("R8 · valeurs vides et null", () => {
  it("posten : « » et false sont inconnus, 0 reste 0", () => {
    expect(posten("Lohn", "", LAGE.GEMESSEN)).toMatchObject({ betrag: null, lage: LAGE.UNBEKANNT });
    expect(posten("Lohn", "  ", LAGE.GEMESSEN).betrag).toBe(null);
    expect(posten("Lohn", false, LAGE.GEMESSEN).betrag).toBe(null);
    expect(posten("Lohn", 0, LAGE.GEMESSEN)).toMatchObject({ betrag: 0, lage: LAGE.GEMESSEN });
    expect(posten("Lohn", "12.5", LAGE.GEMESSEN).betrag).toBe(12.5);
  });
  it("schichtKosten : un Lohn vide manque au total, il ne vaut pas 0 €", () => {
    const r = schichtKosten({ lohn: { betrag: "", lage: LAGE.GEMESSEN } });
    const lohn = r.posten.find((p) => /lohn/i.test(p.name));
    expect(lohn.betrag).toBe(null);
    expect(lohn.lage).toBe(LAGE.UNBEKANNT);
    expect(r.vollstaendig).toBe(false);
  });
  it("kraftstoffKosten : km « » ou consommation « » → inconnu, pas 0 €", () => {
    const v = { wert: 8, lage: LAGE.GEMESSEN, grund: "" };
    expect(kraftstoffKosten({ km: "", kmLage: LAGE.GEMESSEN, verbrauch: v, preisJeLiter: 1.8 }).betrag).toBe(null);
    expect(kraftstoffKosten({ km: 100, kmLage: LAGE.GEMESSEN, verbrauch: { wert: "", lage: LAGE.GEMESSEN }, preisJeLiter: 1.8 }).betrag).toBe(null);
    expect(kraftstoffKosten({ km: 100, kmLage: LAGE.GEMESSEN, verbrauch: v, preisJeLiter: 1.8 }).betrag).toBe(14.4);
  });
  it("kraftstoffKosten : estimé par la distance → le motif le dit", () => {
    const r = kraftstoffKosten({ km: 100, kmLage: LAGE.GESCHAETZT, verbrauch: { wert: 8, lage: LAGE.GEMESSEN, grund: "" }, preisJeLiter: 1.8 });
    expect(r.lage).toBe(LAGE.GESCHAETZT);
    expect(r.grund).toBe("Entfernung geschätzt");
    const r2 = kraftstoffKosten({ km: 100, kmLage: LAGE.GEMESSEN, verbrauch: { wert: 8, lage: LAGE.GESCHAETZT, grund: "Normverbrauch" }, preisJeLiter: 1.8 });
    expect(r2.grund).toBe("Normverbrauch");
  });
  it("prognoseGegenRealitaet({ lagen: null }) ne lève pas", () => {
    expect(() => prognoseGegenRealitaet({ plan: {}, ist: {}, lagen: null })).not.toThrow();
  });
  it("geoTakt({ versuche: null }) ne lève pas", async () => {
    const t = await geoTakt({ matrix: {}, strecken: [{ schluessel: "k", art: "ma", von: "A", nach: "B" }], versuche: null,
      holen: async () => ({ fehler: "netz" }), jetzt: 10000, letzterAufruf: 0 });
    expect(t.ergebnis).toBe(GEO_ERGEBNIS.NETZ);
  });
});
