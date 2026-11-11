// Revue 11.11 (A.l-pdf) · FAUTES des formateurs d'export (brand.js) :
//  · exDatum(null) écrivait « 01.01.1970 » (new Date(null) = l'époque) au lieu
//    de « — » : une date ABSENTE devenait une date FAUSSE sur la pièce ;
//  · exDatum("2026-07-18") passait par UTC : hors d'Europe (ou sur un poste mal
//    réglé) le jour reculait d'un cran ; un jour civil se lit tel qu'écrit ;
//  · exEuro / exZahl écrivaient « -0,00 » pour un reste d'arrondi négatif.
import { describe, it, expect, afterEach, vi } from "vitest";
import { exDatum, exEuro, exZahl, exStundenDez } from "../brand.js";

afterEach(() => { vi.unstubAllEnvs(); });

describe("brand.js · formateurs", () => {
  it("une date absente sort « — », jamais 1970", () => {
    for (const v of [null, undefined, "", "kein Datum", NaN]) expect(exDatum(v), String(v)).toBe("—");
  });
  it("un jour civil ISO sort tel qu'écrit, quel que soit le fuseau du poste", () => {
    vi.stubEnv("TZ", "America/Los_Angeles");
    expect(exDatum("2026-07-18")).toBe("18.07.2026");
    expect(exDatum("2026-01-01")).toBe("01.01.2026");
    vi.stubEnv("TZ", "Pacific/Auckland");
    expect(exDatum("2026-12-31")).toBe("31.12.2026");
  });
  it("un objet Date et un horodatage gardent la lecture locale d'avant", () => {
    expect(exDatum(new Date(2026, 6, 18, 23, 30))).toBe("18.07.2026");
    expect(exDatum(new Date(2026, 6, 18, 12, 0).getTime())).toBe("18.07.2026");
  });
  it("jamais de « -0,00 »", () => {
    expect(exEuro(-0.004)).toBe("0,00 €");
    expect(exZahl(-0.001)).toBe("0,00");
    expect(exZahl(-0.04, 1)).toBe("0,0");
    expect(exStundenDez(-0.2)).toBe("0,00");
  });
  it("les vrais montants ne bougent pas", () => {
    expect(exEuro(-0.01)).toBe("-0,01 €");
    expect(exEuro(1234.565)).toBe(exEuro(1234.57));
    expect(exZahl(-12.5)).toBe("-12,50");
    expect(exZahl(1234.5)).toBe("1.234,50");
    expect(exEuro(0)).toBe("0,00 €");
  });
});
