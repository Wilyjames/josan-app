// ============================================================
//  paie G5 (10.11.2026) — LA KENNZAHL « Urlaubstage » DU PERSONALBUCH NE
//  COMPTE QUE LES JOURS QUE LE COMPTE DÉBITE.
//
//  CAS CHIFFRÉ (novembre 2026, une personne) : Urlaub 02.–04.11. (3 j) +
//  Urlaub 05.–06.11. (2 j) + « Unbezahlt frei » 09.–11.11. (3 j) +
//  « Fortbildung » 16.–18.11. (3 j) + « Sonstiges » 23.11. (1 j).
//  HIER : Kennzahl « Urlaubstage » = 12 — pendant que les lignes du même livre
//  disaient « 3 · nicht vom Konto » (audit2 restes R3) et que le compte
//  n'avait débité que 5 jours.
//  APRÈS : « Urlaubstage » = 5, et la Kennzahl dit à côté « + 7 nicht vom
//  Konto » : rien n'est caché, rien n'est compté comme congé qui n'en est pas.
//  Données inventées et anonymes.
// ============================================================
import { describe, it, expect } from "vitest";
import { personalbuch } from "../buecher/verwaltung.js";
import { istUrlaubAnrechenbar } from "../../verwaltung/logic.js";
import { NICHT_VOM_KONTO } from "../../abwesenheit/logic.js";

const LEUTE = [{ id: "m1", name: "P-G5 Eins" }, { id: "m2", name: "P-G5 Zwei" }];
const OKT = { art: "monat", von: "2026-10-01", bis: "2026-10-31" };
const NOV = { art: "monat", von: "2026-11-01", bis: "2026-11-30" };
const A = (id, art, von, bis, name = "P-G5 Eins") => ({ id, typ: "urlaub", status: "genehmigt", name, maId: name === "P-G5 Eins" ? "m1" : "m2", von, bis, ...(art === undefined ? {} : { art }) });
const ANTRAEGE = [
  A("u-urlaub", "Urlaub", "2026-11-02", "2026-11-04"),
  A("u-ohne-art", undefined, "2026-11-05", "2026-11-06"),
  A("u-unbezahlt", "Unbezahlt frei", "2026-11-09", "2026-11-11"),
  A("u-fortbildung", "Fortbildung", "2026-11-16", "2026-11-18"),
  A("u-sonstiges", "Sonstiges", "2026-11-23", "2026-11-23"),
];
const buchVon = (antraege, spanne) => personalbuch({ verwaltung: {}, antraege, sonstige: [], verf: {}, mitarbeiter: LEUTE, feiertage: () => [] }, { spanne, jetzt: new Date(spanne.bis + "T10:00:00") }).buch;
const kennzahl = (buch) => buch.kennzahlen.find((k) => k.label === "Urlaubstage");

describe("paie G5 — « Urlaubstage » = les jours débités du compte", () => {
  it("5 jours (hier 12), et « + 7 nicht vom Konto » à côté", () => {
    const k = kennzahl(buchVon(ANTRAEGE, NOV));
    expect(k.wert).toBe(5);
    expect(k.sub).toBe(`+ 7 ${NICHT_VOM_KONTO}`);
  });

  it("la Kennzahl suit la règle du compte (istUrlaubAnrechenbar), demande par demande", () => {
    const anrechenbar = ANTRAEGE.filter((a) => istUrlaubAnrechenbar(a.art)).map((a) => a.id);
    expect(anrechenbar).toEqual(["u-urlaub", "u-ohne-art"]);
    expect(kennzahl(buchVon(ANTRAEGE.filter((a) => anrechenbar.includes(a.id)), NOV)).wert).toBe(kennzahl(buchVon(ANTRAEGE, NOV)).wert);
  });

  it("sans absence « nicht vom Konto » : le nombre nu, sans sous-titre (comme hier)", () => {
    const k = kennzahl(buchVon(ANTRAEGE.slice(0, 2), NOV));
    expect(k).toEqual({ label: "Urlaubstage", wert: 5 });
  });

  it("seulement des absences « nicht vom Konto » : 0 jour de congé, « + 7 » à côté", () => {
    const k = kennzahl(buchVon(ANTRAEGE.slice(2), NOV));
    expect(k.wert).toBe(0);
    expect(k.sub).toBe(`+ 7 ${NICHT_VOM_KONTO}`);
  });

  it("la période du livre borne aussi les jours « nicht vom Konto » (règle R2)", () => {
    const U = A("u-quer", "Unbezahlt frei", "2026-10-29", "2026-11-03");   // Do, Fr · Mo, Di
    expect(kennzahl(buchVon([U], OKT))).toEqual({ label: "Urlaubstage", wert: 0, sub: `+ 2 ${NICHT_VOM_KONTO}` });
    expect(kennzahl(buchVon([U], NOV))).toEqual({ label: "Urlaubstage", wert: 0, sub: `+ 2 ${NICHT_VOM_KONTO}` });
  });

  it("deux personnes : chacune compte pour elle, la somme est celle du livre", () => {
    const k = kennzahl(buchVon([...ANTRAEGE, A("z-urlaub", "Urlaub", "2026-11-09", "2026-11-10", "P-G5 Zwei"), A("z-frei", "Sonstiges", "2026-11-12", "2026-11-12", "P-G5 Zwei")], NOV));
    expect(k.wert).toBe(7);
    expect(k.sub).toBe(`+ 8 ${NICHT_VOM_KONTO}`);
  });
});
