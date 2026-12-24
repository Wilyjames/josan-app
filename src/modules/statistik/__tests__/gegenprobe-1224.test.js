// 24.12.2026 — ce que la contre-épreuve de FONCTIONS-1 avait laissé : A3 (double saisi à la main), C3 (Miete par semaine), C5 (deux écritures), D3 (personnes sans taux).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { kostenAusMietmaterial } from "../sammler.js";
import { positionenDerPeriode } from "../logic.js";
import { rentabilitaetGesamt } from "../firmenkosten.js";
import { wieImPlan } from "../baustelleSchreibweise1224.js";
import { doppelVerdacht } from "../wirtschaft.js";
import { ohneSatzAus, lohnStandLesen } from "../lohnStand1224.js";

let K; beforeAll(() => { K = { "statistik:kosten_voll_1224": "an" }; schalterLeserSetzen(() => K); }); afterAll(() => schalterLeserSetzen(null));
const summe = (l) => Math.round(l.reduce((a, p) => a + p.betrag, 0) * 100) / 100;

describe("Gegenprobe", () => {
  it("C3 : 10 € am Tag, vom 05.10. bis 11.11. : jede Woche ihre Tage, der Monat wie vorher", () => {
    const m = { miete: [{ id: "m", bezeichnung: "Pumpe", beginn: "2026-10-05", rueckgabeIst: "2026-11-11", preis: 10, preisArt: "tag", baustelle: "A" }] };
    const l = kostenAusMietmaterial(m, { heute: "2026-12-24" }), monat = (t) => summe(positionenDerPeriode(l, "monat", t)), wochen = ["2026-10-07", "2026-10-14", "2026-10-21", "2026-10-28", "2026-11-04", "2026-11-11"].map((t) => summe(positionenDerPeriode(l, "woche", t)));
    expect(l.map((p) => [p.von, p.bis])).toEqual([["2026-10-05", "2026-10-31"], ["2026-11-01", "2026-11-11"]]);
    expect([monat("2026-10-20"), monat("2026-11-20")]).toEqual([270, l[1].betrag]); expect(wochen.slice(0, 4)).toEqual([70, 70, 70, expect.closeTo(70, 5)]); expect(wochen.reduce((a, b) => a + b, 0)).toBeCloseTo(summe(l), 5);
    delete K["statistik:kosten_voll_1224"]; const alt = kostenAusMietmaterial(m, { heute: "2026-12-24" }); K["statistik:kosten_voll_1224"] = "an"; expect(alt.map((p) => p.betrag)).toEqual(l.map((p) => p.betrag)); expect(alt[0].von).toBeUndefined();
  });
  it("C5 : « bau nord » zählt bei « Bau Nord » ; unbekannt bleibt ; nichts zu ändern : dasselbe Objekt", () => {
    const e = { id: "e", baustelle: "Bau Nord", date: new Date(2026, 9, 6), name: "Test" }, geld = { all: [e], lohnBy: { e: 0 }, fuelBy: {}, erloes: {}, lohnTeileBy: {} };
    const st = { alleKosten: [{ id: "k", kategorie: "frei", betrag: 100, datum: "2026-10-06", baustelle: "bau  nord" }, { id: "x", kategorie: "frei", betrag: 5, datum: "2026-10-06", baustelle: "Neu" }], zuordnungen: { z: { status: "manuell", baustelle: "BAU NORD" } }, echterKraftstoff: new Set(["bau nord"]) };
    const n = wieImPlan(geld, st); expect(n.alleKosten.map((p) => p.baustelle)).toEqual(["Bau Nord", "Neu"]); expect(n.zuordnungen.z.baustelle).toBe("Bau Nord"); expect([...n.echterKraftstoff]).toEqual(["Bau Nord"]); expect(wieImPlan(geld, st)).toBe(n);
    expect(rentabilitaetGesamt({ geld, st, periode: "monat", anker: "2026-10-15" }).zeilen.map((z) => [z.baustelle, z.kosten]).sort()).toEqual([["Bau Nord", 100], ["Neu", 5]]);
    const gut = { alleKosten: [n.alleKosten[0]] }; expect(wieImPlan(geld, gut)).toBe(gut);
  });
  it("A3 : die Miete von Hand und aus der Unterkunft, eine ohne Baustelle : ein Hinweis ; anderer Betrag oder zwei Abteilungen : keiner", () => {
    const hand = { id: "h", eigen: true, kategorie: "unterkunft", betrag: 600, datum: "2026-10-01" }, haus = { id: "u", kategorie: "unterkunft", betrag: 600, datum: "2026-10-01", baustelle: "A", quelle: "unterkunft", quelleId: "u1" };
    const typ = (l) => doppelVerdacht(l).map((x) => x.typ); expect(typ([hand, haus])).toEqual(["von_hand_und_abteilung"]); expect(doppelVerdacht([hand, haus])[0].text).toMatch(/600,00.*von Hand erfasst und aus der Abteilung/);
    expect(typ([{ ...hand, betrag: 601 }, haus])).toEqual([]); expect(typ([{ ...hand, eigen: false, quelle: "x" }, haus])).toEqual([]);
  });
  it("D3 : die Zahl der Personen ohne Satz, für Monat, Quartal und Jahr ; eine Abweisung ist keine 0", async () => {
    const s = [{ monat: "2026-10", ohne_satz: 2 }, { monat: "2026-11", ohne_satz: 3 }, { monat: "2025-11", ohne_satz: 9 }, { monat: "2026-12", ohne_satz: null }];
    expect([ohneSatzAus(s, "monat", "2026-10-15"), ohneSatzAus(s, "quartal", new Date(2026, 11, 24)), ohneSatzAus(s, "jahr", "2026-01-01"), ohneSatzAus(s, "monat", "2026-12-01"), ohneSatzAus(null, "jahr", "2026-01-01")]).toEqual([2, 3, 3, null, null]);
    await expect(lohnStandLesen(async () => ({ error: { message: "42501" } }))).rejects.toThrow("42501");
  });
});
