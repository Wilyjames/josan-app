import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// R3.3 — Lohn: falsche Beträge, je mit Zahlenbeispiel.
import { describe, it, expect } from "vitest";
import { zuschlaegeFuer, ZUSCHLAG_DEF } from "../../../lib/lohn.js";

const sum = (r, name) => r.list.filter((z) => z.name === name).reduce((s, z) => s + z.eur, 0);

describe("R3.3 ① Silvester-Nachtschicht bekommt den Neujahrs-Feiertagszuschlag", () => {
  const sd = { zuschlaege: ZUSCHLAG_DEF };
  const feiertagRegel = ZUSCHLAG_DEF.regeln.find((r) => r.typ === "feiertag" && r.aktiv);

  it("31.12.2026 22:00–06:00 zahlt für 00:00–06:00 den Feiertagszuschlag wie eine Schicht am 01.01.2027", () => {
    expect(feiertagRegel).toBeTruthy();
    const silvester = zuschlaegeFuer(sd, { von: "22:00", bis: "06:00", net: 480 }, new Date(2026, 11, 31), 20);
    const neujahr = zuschlaegeFuer(sd, { von: "00:00", bis: "06:00", net: 360 }, new Date(2027, 0, 1), 20);
    const fNeujahr = sum(neujahr, feiertagRegel.name);
    expect(fNeujahr).toBeGreaterThan(0);
    // 6 h × 20 € × Satz — dieselben sechs Stunden, derselbe Betrag
    expect(sum(silvester, feiertagRegel.name)).toBeCloseTo(fNeujahr, 6);
  });

  it("eine Nacht 30.12 → 31.12 bleibt ohne Feiertagszuschlag", () => {
    const r = zuschlaegeFuer(sd, { von: "22:00", bis: "06:00", net: 480 }, new Date(2026, 11, 30), 20);
    expect(sum(r, feiertagRegel.name)).toBe(0);
  });
});

import { kategorienAusDaten } from "../nachweis.js";

describe("R3.3 ⑤ Büro: bezahlte Feiertage auch nach 2026", () => {
  const MA = { id: "B1", name: "Bea Büro" };
  const sd = { mitarbeiter: [MA], loehne: { B1: { std: 20 } }, zuschlaege: ZUSCHLAG_DEF };
  const buero = (d) => ({ maId: "B1", datum: d, stunden: 8, geprueft: { von: "x" } });
  const feiertageIm = (monat, tage) => kategorienAusDaten({ monat, ma: MA, buero: tage.map(buero),
    feiertage: ZUSCHLAG_DEF.feiertage, sd }).filter((x) => x.kuerzel === "Feiertag").map((x) => x.datum);

  it("Dezember 2026 (Hausliste) bezahlt 25.12.", () => {
    expect(feiertageIm("2026-12", ["2026-12-01"])).toContain("2026-12-25");
  });
  it("Januar 2027 bezahlt Neujahr (Freitag, 01.01.2027)", () => {
    expect(feiertageIm("2027-01", ["2027-01-04"])).toContain("2027-01-01");
  });
  it("März 2027 bezahlt Karfreitag (26.03.) und Ostermontag (29.03.)", () => {
    expect(feiertageIm("2027-03", ["2027-03-01"])).toEqual(expect.arrayContaining(["2027-03-26", "2027-03-29"]));
  });
});

import { kategorienLohn } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { berechneLohnMonat } from "../logic.js";
import { konditionenAnwenden } from "../konditionen.js";
import { afterEach } from "vitest";

describe("R3.3 ②/④ Urlaubsentgelt nach 13 Wochen", () => {
  const MA = { id: "MA-UE", name: "Nacht, Nora", vertrag: "vollzeit" };
  const sd = { mitarbeiter: [MA], loehne: { [MA.id]: { std: 18 } }, zuschlaege: ZUSCHLAG_DEF, urlaubsentgelt: "13wochen" };
  const nacht = (d) => ({ id: "e" + d.getTime(), name: MA.name, funktion: "", von: "22:00", bis: "06:00", net: 450, status: "", date: d });
  afterEach(() => konditionenAnwenden([]));

  it("② der Stundenzettel (Nachweis) zahlt denselben Urlaubsbetrag wie der Lohn-Monat", () => {
    const einsaetze = Array.from({ length: 12 }, (_, i) => { const d = new Date(2026, 5, 8, 12); d.setDate(d.getDate() + 7 * i); return nacht(d); });
    const urlaub = { id: "U", typ: "urlaub", status: "genehmigt", name: MA.name, von: "2026-09-01", bis: "2026-09-02" };
    const kats = kategorienAusDaten({ monat: "2026-09", ma: MA, antraege: [urlaub], einsaetze, sd });
    const satz = kats.find((k) => k.kuerzel === "Urlaub").satz;
    expect(satz).toBeGreaterThan(18);                     // Nachtzuschläge heben den Schnitt
    const lohnMonat = kategorienLohn(sd, MA, kats).betrag; // so rechnet berechneLohnMonat
    expect(lohnMonat).toBeCloseTo(2 * 8 * satz, 6);
    const res = berechneLohnMonat({ einsaetze, sd, konfig: {}, ist: {}, monat: "2026-09",
      kategorienJeMa: new Map([["nacht, nora", kats]]) });
    const row = res.rows.find((r) => r.name === MA.name);
    expect(row.katBetrag).toBeCloseTo(lohnMonat, 6);
    const n = nachweisMonat({ monat: "2026-09", name: MA.name, sd, einsaetze, ist: {}, kategorien: kats });
    // im September keine Schicht: der Grundlohn des Dokuments sind genau die zwei Urlaubstage
    expect(n.lohnkosten.grundlohn.summe).toBeCloseTo(row.katBetrag, 6);
  });

  it("④ eine Lohnerhöhung während des Urlaubs: kein Tag unter dem Grundlohn des Tages", () => {
    konditionenAnwenden([{ mitarbeiterId: MA.id, art: "grundlohn", wert: 25, gueltigAb: "2026-10-01" }]);
    const einsaetze = Array.from({ length: 12 }, (_, i) => { const d = new Date(2026, 5, 29, 12); d.setDate(d.getDate() + 7 * i); return nacht(d); });
    const urlaub = { id: "U", typ: "urlaub", status: "genehmigt", name: MA.name, von: "2026-09-28", bis: "2026-10-02" };
    const kats = kategorienAusDaten({ monat: "2026-10", ma: MA, antraege: [urlaub], einsaetze, sd });
    const okt = kats.filter((k) => k.kuerzel === "Urlaub");
    expect(okt.map((k) => k.datum)).toEqual(["2026-10-01", "2026-10-02"]);
    expect(okt[0].satz).toBeLessThan(25);                 // Schnitt aus der Zeit vor der Erhöhung
    // 2 Tage × 8 h × 25 € = 400 € — nie weniger als ohne die Option
    expect(kategorienLohn(sd, MA, kats).betrag).toBeCloseTo(400, 6);
  });
});

import { istEinsatz, netMinutes, lohnVoll } from "../../../lib/lohn.js";

describe("R3.3 ⑥ freigegebene Ist-Zeit in der Nacht der Zeitumstellung (25.10.2026)", () => {
  const ist = { von: "22:00", bis: "06:00", st: "ok" };
  const tag = new Date(2026, 9, 24);
  it("die Ist-Zeit zählt die gelebten Minuten wie der Plan (495, nicht 450)", () => {
    const plan = netMinutes("22:00", "06:00", tag);
    expect(plan).toBe(495);
    expect(istEinsatz({ von: "22:00", bis: "06:00", net: plan }, ist, tag).e.net).toBe(495);
    expect(istEinsatz({ von: "22:00", bis: "06:00", net: plan, date: tag }, ist).e.net).toBe(495);
  });
  it("lohnVoll zahlt nach der Freigabe nicht weniger als den Plan", () => {
    const MA = { id: "M1", name: "Nina Nacht" };
    const sd = { mitarbeiter: [MA], loehne: { M1: { std: 20 } }, zuschlaege: ZUSCHLAG_DEF };
    const e = { name: MA.name, funktion: "", von: "22:00", bis: "06:00", net: 495, status: "" };
    const ohne = lohnVoll(sd, e, tag, null);
    const mit = lohnVoll(sd, e, tag, ist);
    expect(mit.ist).toBe(true);
    expect(mit.grund).toBeCloseTo(ohne.grund, 6);           // 8,25 h × 20 € = 165 €
    expect(mit.grund).toBeCloseTo(165, 6);
  });
});

import { readFileSync } from "node:fs";
import { abzugKappung } from "../../antraege/timeline.js";

// La nuit du changement d'heure (minutes vécues 495 contre 450) n'existe qu'en heure de Berlin. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin ; aucun calcul de paie touché).
process.env.TZ = "Europe/Berlin";

describe("R3.3 ③ Lohn › Abzüge: der Abzugsdeckel kennt die bezahlten Abwesenheiten", () => {
  const MA = { id: "M1", name: "Max Muster", vertrag: "vollzeit" };
  const sd = { mitarbeiter: [MA], loehne: { M1: { std: 18 } }, zuschlaege: ZUSCHLAG_DEF };
  const einsaetze = [{ id: "e1", name: MA.name, funktion: "", von: "07:00", bis: "15:30", net: 480, status: "", date: new Date(2026, 8, 1, 12) }];
  const urlaub = { id: "U", typ: "urlaub", status: "genehmigt", name: MA.name, von: "2026-09-02", bis: "2026-09-15" };

  it("1 Schicht + 10 Urlaubstage: 500 € Vorschuss werden ganz abgezogen (Brutto 1 584 €, nicht 144 €)", () => {
    const kats = kategorienAusDaten({ monat: "2026-09", ma: MA, antraege: [urlaub], einsaetze, sd });
    const mit = berechneLohnMonat({ einsaetze, sd, konfig: {}, monat: "2026-09", kategorienJeMa: new Map([["max muster", kats]]) });
    expect(mit.rows[0].brutto).toBeCloseTo(1584, 6);       // 8 h × 18 + 10 × 8 h × 18
    expect(abzugKappung({ rest: 500, verfuegbar: mit.rows[0].brutto })).toMatchObject({ betrag: 500, uebertrag: 0, gekappt: false });
  });

  it("der Reiter rechnet mit derselben Kategorien-Karte wie Lohn-Monat", () => {
    const tab = readFileSync(new URL("../components/LohnabzuegeTab.jsx", import.meta.url), "utf8");
    const bereich = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
    expect(tab).toContain("kategorienJeMa: kategorienJeMaFuer ? kategorienJeMaFuer(m) : undefined");
    expect(bereich).toMatch(/<LohnabzuegeTab[^>]*kategorienJeMaFuer=\{kategorienJeMaFuer\}/);
  });
});
