// ============================================================
//  BUGS-947 / L10 · S127-8 — UNE CASE VIDE DEVENAIT UN ZERO MESURE,
//  ET L'ECART « -100 % » ENTRAIT AU CLASSEMENT.
//
//  Le fait : `zahlOderNull` refusait `null` et ce qui n'est pas fini. Mais
//  `Number("")` vaut 0, et 0 est fini : une mesure ABSENTE passait donc pour
//  un vrai zero. `achsenAbweichung` rendait alors un ecart complet, avec
//  `vergleichbar: true` — contre son propre commentaire : « les deux cotes
//  doivent etre connus, sinon ce n'est pas un ecart, c'est une ignorance, et
//  elle se dit comme telle ».
// ============================================================
import { describe, it, expect } from "vitest";
import { achsenAbweichung, LAGE } from "../../../modules/einsatzsteuerung/logic.js";

describe("S127-8 · une mesure absente reste inconnue", () => {
  it("les deux cas mesures du rapport", () => {
    for (const leer of ["", "  "]) {
      const r = achsenAbweichung(10, leer);
      expect(r.ist).toBeNull();
      expect(r.differenz).toBeNull();
      expect(r.prozent).toBeNull();
      expect(r.vergleichbar).toBe(false);
      expect(r.lage).toBe(LAGE.UNBEKANNT);
      expect(r.grund).toBe("keine_messung");
    }
  });

  it("l'ancien comportement : -100 % et comparable", () => {
    // Ce que l'on obtenait quand le vide valait zero, pour memoire.
    const alsNull = achsenAbweichung(10, 0);
    expect(alsNull.prozent).toBe(-100);
    expect(alsNull.vergleichbar).toBe(true);
  });

  it("un vide du cote PLAN est aussi une ignorance", () => {
    const r = achsenAbweichung("", 10);
    expect(r.plan).toBeNull();
    expect(r.grund).toBe("keine_prognose");
    expect(r.vergleichbar).toBe(false);
  });

  it("un booleen n'est pas une mesure", () => {
    expect(achsenAbweichung(10, true).ist).toBeNull();
    expect(achsenAbweichung(10, false).ist).toBeNull();
    expect(achsenAbweichung(true, 10).plan).toBeNull();
  });

  it("un vrai zero reste un vrai zero", () => {
    const r = achsenAbweichung(10, 0);
    expect(r.ist).toBe(0);
    const s = achsenAbweichung(10, "0");
    expect(s.ist).toBe(0);
    expect(s.prozent).toBe(-100);
  });

  it("les nombres et les chaines numeriques passent comme avant", () => {
    expect(achsenAbweichung(10, 12).differenz).toBe(2);
    expect(achsenAbweichung("10", "12").differenz).toBe(2);
    expect(achsenAbweichung(10, 12.5).prozent).toBe(25);
  });
});
