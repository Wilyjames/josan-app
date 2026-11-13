// F10c (audit einsatzsteuerung H2) — `kmLage: LAGE.GEMESSEN` en dur : un coût carburant calculé sur
// une distance à vol d'oiseau sortait « berechnet ». Attendu : le maillon le plus faible des trajets.
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "./_app.js";
import { kraftstoffKosten, LAGE, LAGE_RANG } from "../../modules/einsatzsteuerung/logic.js";

const code = block("const kp=kraftstoffKosten({km:kmS,", "preisJeLiter:preisL});");
const kosten = (wege) => ausfuehren(`${code}\nreturn kp;`, { kraftstoffKosten, LAGE, LAGE_RANG, wege,
  kmS: wege.reduce((s, w) => s + w.km, 0), verbrauch: { wert: 8, lage: LAGE.GEMESSEN, grund: "" }, preisL: 1.7 });

describe("LOT C · F10c — la fiabilité du coût carburant suit celle de la distance", () => {
  it("une distance estimée (Luftlinie) → le poste est « geschaetzt », pas mieux", () => {
    expect(kosten([{ km: 40, lage: LAGE.GEMESSEN }, { km: 60, lage: LAGE.GESCHAETZT }]).lage).toBe(LAGE.GESCHAETZT);
  });
  it("distances calculées → « berechnet » ; toutes mesurées → « gemessen »", () => {
    expect(kosten([{ km: 40, lage: LAGE.BERECHNET }]).lage).toBe(LAGE.BERECHNET);
    expect(kosten([{ km: 40, lage: LAGE.GEMESSEN }]).lage).toBe(LAGE.GEMESSEN);
  });
  it("le montant ne change pas", () => {
    expect(kosten([{ km: 100, lage: LAGE.GESCHAETZT }]).betrag).toBe(13.6);
  });
});
