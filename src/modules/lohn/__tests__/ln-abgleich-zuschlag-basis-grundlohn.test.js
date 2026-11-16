// ============================================================
//  04.11.2026 · LN-ABGLEICH — DIE %-ZUSCHLÄGE RECHNEN AUF DEN GRUNDLOHN.
//
//  Abgeleitet aus den Lohnnachweisen der Firma (Stundenzettel-Zusammenstellung
//  2025/2026, Lohnkosten-Block) : « ÜZ - 25% · NZ - 25% · SZ - 50% · FZ - 100% »
//  stehen IMMER als Grundlohn × Prozent (16 € → 4 · 4 · 8 · 16 €), gleich
//  welcher Funktionscode die Stunde trägt ; der Funktionszusatz zahlt nur die
//  Stunden seines Codes. Die Paie rechnete mit Grundlohn + Zusatz.
//
//  MONDE INVENTÉ : « LN-Muster », chantier « LN Musterstadt », Sätze erfunden.
// ============================================================
import { describe, it, expect } from "vitest";
import { lohnVoll, zuschlaegeFuer, zuschlagBasisAm, zuschlagBasisAb, ZUSCHLAG_BASIS_GRUNDLOHN_AB, rateFor, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { lohnEinsatz } from "../logic.js";

const MA = { id: "ln-m", name: "LN-Muster", vertrag: "vollzeit_168" };
const REGELN = [
  { id: "z-nacht", name: "Nachtzuschlag", proz: 25, typ: "nacht", von: "23:00", bis: "06:00", tage: [], aktiv: true },
  { id: "z-so", name: "Sonntagszuschlag", proz: 50, typ: "tag", von: "", bis: "", tage: [6], aktiv: true },
  { id: "z-uez", name: "Überstundenzuschlag (ÜZ)", proz: 25, typ: "ueberstunden", referenzStunden: 8, aktiv: true },
];
const sdMit = (lohn) => ({ mitarbeiter: [MA], loehne: { [MA.id]: lohn }, funktionsZusaetze: {},
  zuschlaege: { feiertage: [], regeln: REGELN }, vertragStunden: {} });
const SD = sdMit({ std: 16, zusaetze: { "150": 2 } });
const wirk = statusWirkung("");
// Di 17.11.2026, 22:00–06:30, 30 min Pause → 480 min ; Nachtfenster 23–06 : 7 h Fenster.
const NACHT = { id: "n1", name: MA.name, funktion: "150 SA", von: "22:00", bis: "06:30", net: 480, wirk, status: "" };
const TAG_NACHT = new Date(2026, 10, 17);
// Mo 16.11.2026, 07:00–19:00, 60 min Pause → 660 min : 3 h über der Tagesreferenz 8 h.
const LANG = { id: "l1", name: MA.name, funktion: "150 SA", von: "07:00", bis: "19:00", net: 660, wirk, status: "" };
const TAG_LANG = new Date(2026, 10, 16);
const R2 = (x) => Math.round(x * 100) / 100;

describe("LN-ABGLEICH · Basis der %-Zuschläge = Grundlohn", () => {
  it("der Satz der Schicht trägt den Zusatz (18 €), die Zuschläge rechnen auf 16 €", () => {
    expect(rateFor(SD, MA.id, "150 SA", TAG_NACHT)).toBe(18);
    expect(zuschlagBasisAm(SD, MA.id, TAG_NACHT, 18)).toBe(16);
    const L = lohnVoll(SD, NACHT, TAG_NACHT, null);
    expect(L.rate).toBe(18);
    expect(L.grund).toBe(8 * 18);            // der Zusatz bleibt im Stundenlohn
    expect(L.zuBasis).toBe(16);
    const nz = L.zu.list.find((z) => z.name === "Nachtzuschlag");
    expect(nz.eur).toBeCloseTo(nz.h * 16 * 0.25, 9);
    expect(L.zu.sum).toBeCloseTo(zuschlaegeFuer(SD, NACHT, TAG_NACHT, 16).sum, 9);
    expect(L.zu.sum).toBeLessThan(zuschlaegeFuer(SD, NACHT, TAG_NACHT, 18).sum);
  });

  it("ÜZ nach 8 h : 3 h × 16 € × 25 % = 12,00 € (nicht 13,50 € auf 18 €)", () => {
    const L = lohnVoll(SD, LANG, TAG_LANG, null);
    const uez = L.zu.list.find((z) => z.typ === "ueberstunden");
    expect(uez.h).toBe(3);
    expect(R2(uez.eur)).toBe(12);
  });

  it("lohnEinsatz (Lohn-Monat) zahlt dieselben Zuschläge wie lohnVoll", () => {
    const e = { ...LANG, date: TAG_LANG };
    const r = lohnEinsatz(SD, {}, e, null);
    expect(R2(r.zuschlaege.sum)).toBe(12);
    expect(R2(r.brutto)).toBe(R2(11 * 18 + 12));
  });

  it("der Nachweis druckt dasselbe Euro : NZ und ÜZ auf den Grundlohn", () => {
    const einsaetze = [NACHT, LANG].map((e, i) => ({ ...e, monday: (i ? TAG_LANG : TAG_NACHT).toISOString(), tag: 0 }));
    const n = nachweisMonat({ monat: "2026-11", name: MA.name, sd: SD, einsaetze });
    const z = n.lohnkosten.zuschlaege;
    expect(z.uez.stunden).toBe(3);
    expect(z.uez.summe).toBe(12);
    const L = lohnVoll(SD, NACHT, TAG_NACHT, null);
    const nzPaie = L.zu.list.find((x) => x.name === "Nachtzuschlag");
    expect(z.nz.summe).toBe(R2(nzPaie.eur));
    expect(z.nz.summe).toBe(R2(nzPaie.h * 16 * 0.25));   // exakte Stunden × Grundlohn × 25 %
    // der Zusatz des Codes 150 : 19 h × 2 € — er wird gezahlt, aber nie mit Prozent vervielfacht
    expect(n.lohnkosten.funktionen["150"].summe).toBe(38);
  });

  it("ohne Grundlohn (nur ein fester Satz je Funktion) bleibt der Satz die Basis", () => {
    const sdFest = sdMit({ "150 SA": 20 });
    expect(rateFor(sdFest, MA.id, "150 SA", TAG_LANG)).toBe(20);
    const L = lohnVoll(sdFest, LANG, TAG_LANG, null);
    expect(L.zuBasis).toBe(20);
    expect(R2(L.zu.list.find((z) => z.typ === "ueberstunden").eur)).toBe(15);
  });

  it("eine €/h-Regel hängt von keiner Basis ab", () => {
    const sdEur = { ...SD, zuschlaege: { feiertage: [], regeln: [{ ...REGELN[2], einheit: "eur", eurProStunde: "5" }] } };
    const L = lohnVoll(sdEur, LANG, TAG_LANG, null);
    expect(R2(L.zu.sum)).toBe(15);
  });

  it("datiert : vor dem Stichtag (01.09.2026, Inhaber « tte les regle c est ab 01.09 ») bleibt die Basis der Satz der Schicht — August ändert sich nicht", () => {
    expect(ZUSCHLAG_BASIS_GRUNDLOHN_AB).toBe("2026-09-01");
    const aug = new Date(2026, 7, 19);
    expect(zuschlagBasisAm(SD, MA.id, aug, 18)).toBe(18);
    expect(zuschlagBasisAm(SD, MA.id, "2026-08-31", 18)).toBe(18);
    expect(zuschlagBasisAm(SD, MA.id, "2026-09-01", 18)).toBe(16);
    const L = lohnVoll(SD, LANG, aug, null);
    expect(R2(L.zu.list.find((z) => z.typ === "ueberstunden").eur)).toBe(13.5);   // 3 h × 18 € × 25 %
  });

  it("der Lohnmanager kann den Stichtag setzen (sd.zuschlagBasisAb)", () => {
    const sdFrueh = { ...SD, zuschlagBasisAb: "2026-01-01" };
    expect(zuschlagBasisAb(sdFrueh)).toBe("2026-01-01");
    expect(zuschlagBasisAm(sdFrueh, MA.id, new Date(2026, 7, 19), 18)).toBe(16);
    expect(zuschlagBasisAb({ zuschlagBasisAb: "irgendwann" })).toBe(ZUSCHLAG_BASIS_GRUNDLOHN_AB);
  });
});
