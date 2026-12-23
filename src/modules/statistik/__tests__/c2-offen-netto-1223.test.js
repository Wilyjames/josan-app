// 23.12.2026 — une facture impayée de 1.000 € netto (1.190 € brutto, 1.190 € offen) vaut 1.000 € d'Erlös, pas 1.190 €.
import { describe, it, expect } from "vitest";
import { buildGeld, margeRechnungAnwenden, restNetto } from "../../../lib/geld.js";
import { rechnregMitZahlung } from "../../ln/rechnungKreis1213.js";
import { gemerkt } from "../../ln/useRechnregEineQuelle1213.js";
import { wochenEinnahmen } from "../../../lib/bugs947/wochenGeld.js";
import { erloesStufenJeBaustelle, erloesOffenJeBaustelle } from "../wirtschaft.js";

const F = (mehr) => ({ nr: "R-1", netto: 1000, brutto: 1190, eingB: 0, eingNetto: 0, offen: 1190, status: "offen", baustelle: "Probe", datum: "2026-12-10", anteile: { Probe: 1 }, ...mehr });
const zeile = (mehr) => ({ baustelle: "Probe", erloes: 0, kosten: 400, ...mehr });
const rent = (f, z) => margeRechnungAnwenden({ zeilen: [zeile(z)], summe: { erloes: (z && z.erloes) || 0, kosten: 400 } }, { forderungen: [f] }, { an: true });

describe("offener Betrag : brutto im Rechnungsausgang, netto im Erlös", () => {
  it("restNetto : offen, teilbezahlt, ohne MwSt., ohne Angaben", () => {
    expect(restNetto(F())).toBe(1000);
    expect(restNetto(F({ offen: 595 }))).toBe(500);
    expect(restNetto(F({ brutto: 1000, offen: 1000 }))).toBe(1000);
    expect(restNetto(F({ offen: 1000 }))).toBe(1000);   // Spalte schon netto
    expect(restNetto({ offen: 77 })).toBe(77);
    expect(restNetto(null)).toBe(0);
  });
  it("Rentabilität : Erlös und Gewinn netto, vor wie nach der Zahlung gleich", () => {
    const offen = rent(F()).zeilen[0];
    expect([offen.erloes, offen.gewinn, offen.zuKassieren]).toEqual([1000, 600, 1000]);
    const halb = rent(F({ offen: 595, eingNetto: 500 }), { erloes: 500 });
    expect([halb.zeilen[0].erloes, halb.summe.erloes, halb.zeilen[0].zuKassieren]).toEqual([1000, 1000, 500]);
  });
  it("Wirtschaft und Alarm nennen dieselbe Zahl", () => {
    const s = erloesStufenJeBaustelle({ zeile: zeile(), forderungen: [F()] });
    expect([s.fakturiert.wert, s.forderung.wert]).toEqual([1000, 1000]);
    expect(erloesOffenJeBaustelle([F()], [zeile()]).probe).toBe(1000);
  });
  it("eine Gutschrift (netto) mindert den offenen Betrag um ihren Bruttowert", () => {
    const g = buildGeld({ weeks: [], stammdaten: {} }, {}, { rechnreg: { rows: [F({ offen: 1190 }), { nr: "G-1", netto: -200, brutto: -238, eingNetto: 0, offen: 0, status: "gutschrift", baustelle: "Probe", datum: "2026-12-12" }] } });
    const f = g.forderungen.find((x) => x.nr === "R-1");
    expect([f.offen, restNetto(f)]).toEqual([952, 800]);
  });
  it("eine im LN-Management als bezahlt eingetragene Rechnung zählt einmal, nicht doppelt", () => {
    const reg = rechnregMitZahlung({ rows: [F()] }, { k: { nr: "R-1", bestaetigt: true, bezahltAm: "2026-12-20" } });
    expect(reg.rows[0]).toMatchObject({ status: "bezahlt", eingNetto: 1000, offen: 0 });
    expect(buildGeld({ weeks: [], stammdaten: {} }, {}, { rechnreg: reg }).forderungen).toEqual([]);
  });
  it("gleiche Eingaben geben dasselbe Objekt (das Cockpit merkt sich sein Ergebnis an der Identität)", () => {
    const reg = { rows: [F()] }, z = { k: { nr: "R-1", bestaetigt: true, bezahltAm: "2026-12-20" } };
    expect(gemerkt(reg, z)).toBe(gemerkt(reg, z));
    expect(gemerkt(reg, { ...z }).rows[0].offen).toBe(0);
    expect(gemerkt(reg, {})).toBe(reg);
    expect(gemerkt(null, z)).toBe(null);
  });
  it("Wochenplan : eine Gutschrift mindert die Einnahmen der Woche, mit und ohne Bezug", () => {
    const w = { von: "2026-12-21T00:00:00.000Z", bis: "2026-12-27T00:00:00.000Z", anr: "A-1" };
    const G = { nr: "G-1", netto: -200, eingNetto: 0, offen: 0, status: "gutschrift", datum: "2026-12-23", ...w };
    const e = (rows) => wochenEinnahmen({ fin: null, rechnreg: { rows }, anrs: ["A-1"], montag: new Date(2026, 11, 21) });
    const voll = F({ ...w, eingNetto: 1000, offen: 0, status: "bez." });
    expect(e([voll])).toBe(1000);
    expect(e([voll, { ...G, baustelle: "Probe" }])).toBe(800);
    expect(e([voll, { ...G, baustelle: "" }])).toBe(800);
  });
});
