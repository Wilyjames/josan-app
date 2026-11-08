// ============================================================
//  27.10.2026 · R3.2 F1 — URLAUBSENTGELT : UNE ALTERNATIVE, PAS UN CHANGEMENT.
//
//  Décision du propriétaire (QCM) : § 11 BUrlG, moyenne des 13 semaines,
//  Zuschläge réguliers oui, Überstunden non — et, précision du même jour :
//  « le F1 doit être une alternative qu'il peut activer ou pas » · « le
//  standard c'est 8 × Grundlohn ».
// ============================================================
import { describe, it, expect } from "vitest";
import { lohnVoll, kategorienLohn, ZUSCHLAG_DEF } from "../../../lib/lohn.js";
import { kategorienAusDaten } from "../nachweis.js";
import { urlaubStundensatz, urlaubsentgelt13Wochen } from "../urlaubsentgelt.js";

const MA = { id: "MA-UE", name: "Nacht, Nora", vertrag: "vollzeit" };
const basis = { mitarbeiter: [MA], loehne: { [MA.id]: { std: 18 } }, zuschlaege: ZUSCHLAG_DEF };
const nacht = (iso) => ({ name: MA.name, funktion: "", von: "22:00", bis: "06:00", net: 450, status: "",
  date: new Date(iso + "T12:00:00") });
// 13 semaines avant le 01.09.2026 : du 02.06 au 31.08 — une nuit par semaine
const einsaetze = Array.from({ length: 12 }, (_, i) => {
  const d = new Date("2026-06-08T12:00:00"); d.setDate(d.getDate() + 7 * i);
  return nacht(d.toISOString().slice(0, 10));
});
const urlaub = { id: "U", typ: "urlaub", status: "genehmigt", name: MA.name, von: "2026-09-01", bis: "2026-09-02" };

describe("F1 · Urlaubsentgelt — Standard 8 h × Grundlohn, 13 Wochen nur auf Wunsch", () => {
  it("Standard (Option aus): 8 h × 18 € = 144 € je Urlaubstag, wie bisher", () => {
    expect(urlaubsentgelt13Wochen(basis)).toBe(false);
    const kats = kategorienAusDaten({ monat: "2026-09", ma: MA, antraege: [urlaub], einsaetze, sd: basis });
    expect(kats.every((k) => k.satz == null)).toBe(true);
    expect(kategorienLohn(basis, MA, kats).betrag).toBe(288);
  });

  it("Option an: Satz = Durchschnitt (Grundlohn + Zuschläge) je bezahlter Stunde der 13 Wochen", () => {
    const sd = { ...basis, urlaubsentgelt: "13wochen" };
    const r = urlaubStundensatz({ sd, ma: MA, einsaetze, von: "2026-09-01" });
    const summe = einsaetze.reduce((s, e) => s + lohnVoll(sd, e, e.date).total, 0);
    const std = einsaetze.reduce((s, e) => s + lohnVoll(sd, e, e.date).net, 0) / 60;
    expect(r.quelle).toBe("13-wochen");
    expect(r.satz).toBeCloseTo(Math.round(summe / std * 100) / 100, 2);
    expect(r.satz).toBeGreaterThan(18);   // die Nachtzuschläge zählen mit
    const kats = kategorienAusDaten({ monat: "2026-09", ma: MA, antraege: [urlaub], einsaetze, sd });
    expect(kategorienLohn(sd, MA, kats).betrag).toBeCloseTo(2 * 8 * r.satz, 2);
  });

  it("Option an, aber keine Einsätze in den 13 Wochen: Grundlohn — nie weniger", () => {
    const sd = { ...basis, urlaubsentgelt: "13wochen" };
    expect(urlaubStundensatz({ sd, ma: MA, einsaetze: [], von: "2026-09-01" }))
      .toMatchObject({ satz: 18, quelle: "grundlohn" });
    const kats = kategorienAusDaten({ monat: "2026-09", ma: MA, antraege: [urlaub], einsaetze: [], sd });
    expect(kategorienLohn(sd, MA, kats).betrag).toBe(288);
  });

  it("die Zahl der Urlaubstage ändert sich nicht — nur der Preis eines Tages", () => {
    const sd = { ...basis, urlaubsentgelt: "13wochen" };
    const aus = kategorienAusDaten({ monat: "2026-09", ma: MA, antraege: [urlaub], einsaetze, sd: basis });
    const an = kategorienAusDaten({ monat: "2026-09", ma: MA, antraege: [urlaub], einsaetze, sd });
    expect(an.map((k) => [k.datum, k.stunden])).toEqual(aus.map((k) => [k.datum, k.stunden]));
  });
});
