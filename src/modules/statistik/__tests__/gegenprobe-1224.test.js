// 24.12.2026 — ce que la contre-épreuve de FONCTIONS-1 avait laissé : A3 (double saisi à la main), C3 (Miete par semaine), C5 (deux écritures), D3 (personnes sans taux).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { kostenAusMietmaterial } from "../sammler.js";
import { positionenDerPeriode, expandRecurring, kostenHorizont } from "../logic.js";
import { kraftstoffJeEinsatz } from "../finanzenKraftstoff.js";
import { rentabilitaetGesamt } from "../firmenkosten.js";
import { wieImPlan } from "../baustelleSchreibweise1224.js";
import { doppelVerdacht } from "../wirtschaft.js";
import { kostenAenderungen, nachAbschluss } from "../nachAbschluss1224.js";
import { geaendertNachAbschluss } from "../fehltInKosten1224.js";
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

describe("Regeln (COORD, 24.12. 19:48)", () => {
  const T = (id, iso, baustelle = "A") => ({ id, baustelle, date: new Date(`${iso}T12:00:00`), name: "Test", auto: "XX", net: 480, wirk: { fuel: true, zaehlt: true } });
  const geldVon = (all) => ({ all, valid: all, lohnBy: {}, fuelBy: Object.fromEntries(all.map((e) => [e.id, 50])), erloes: {}, lohnTeileBy: {}, netBy: {} });
  const kraft = (geld, st, periode = "monat", anker = "2026-10-15") => rentabilitaetGesamt({ geld, st, periode, anker }).zeilen.reduce((a, z) => a + z.kraftstoff, 0);
  it("B2 : ein Beleg von 10 € ersetzt die Schätzung seiner Woche, nicht die des Monats ; Finanzen rechnet gleich", () => {
    const geld = geldVon([T("1", "2026-10-06"), T("2", "2026-10-13"), T("3", "2026-10-20")]), pos = { id: "k", kategorie: "kraftstoff", quelle: "kraftstoff_anfrage", quelleId: "a", betrag: 10, datum: "2026-10-13", baustelle: "A" };
    const st = { alleKosten: [pos], abgeleiteteKosten: [pos], echterKraftstoff: new Set(["A"]) }; expect(kraft(geld, st)).toBe(110); const f = kraftstoffJeEinsatz(geld, st); expect(geld.all.reduce((a, e) => a + f(e), 0) + f.ohneEinsatz.reduce((a, p) => a + p.betrag, 0)).toBe(110);
    delete K["statistik:kosten_voll_1224"]; expect(kraft(geldVon(geld.all), { ...st })).toBe(10); K["statistik:kosten_voll_1224"] = "an";
  });
  it("B2 : Woche über den Monatswechsel : jeder Monat sein Teil", () => {
    const geld = geldVon([T("1", "2026-10-29"), T("2", "2026-11-01")]), st = { alleKosten: [{ id: "k", kategorie: "kraftstoff", quelle: "kraftstoff_anfrage", quelleId: "a", betrag: 10, datum: "2026-11-01", baustelle: "A" }], echterKraftstoff: new Set(["A"]) };
    expect([kraft(geld, st), kraft(geld, st, "monat", "2026-11-10"), kraft(geld, st, "jahr")]).toEqual([50, 10, 60]);
  });
  it("A4 : das Tankgeld am Fahrzeug, verteilt auf A, steht nicht mehr neben der Schätzung derselben Woche", () => {
    const geld = geldVon([{ ...T("1", "2026-10-06"), maId: "m1" }]), st = { alleKosten: [{ id: "k", kategorie: "kraftstoff", quelle: "kraftstoff_anfrage", quelleId: "a", betrag: 80, datum: "2026-10-06", fahrzeugId: "f1" }], echterKraftstoff: new Set(), fahrzeugPlan: { fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 1", mitarbeiterId: "m1" }], zuordnungen: [], anfragen: [], mitarbeiter: [] } };
    expect(kraft(geld, st)).toBe(80); delete K["statistik:kosten_voll_1224"]; expect(kraft(geldVon(geld.all), { ...st })).toBe(130); K["statistik:kosten_voll_1224"] = "an";   // vorher 130 €, 50 € doppelt
  });
  it("C2 : 1.000 € im Jahr : je Monat ein Zwölftel, das Jahr auf den Cent ; Quartal ein Drittel ; Ende gilt ; DATEV behält die Fälligkeit", () => {
    const j = { id: "j", kategorie: "frei", betrag: 1000, datum: "2026-03-31", rhythmus: "jaehrlich" }, q = { id: "q", kategorie: "frei", betrag: 100, datum: "2026-02-10", rhythmus: "quartalsweise", guelltigBis: "2026-06-30" };
    const fuer = (kp, p, a) => summe(positionenDerPeriode(expandRecurring([kp], { bis: kostenHorizont(p, a), jeMonat: true }), p, a));
    expect(fuer(j, "monat", "2026-05-10")).toBe(83.33); expect(fuer(j, "monat", "2026-12-10")).toBe(83.37); expect(fuer(j, "jahr", "2026-05-10")).toBe(1000); expect(fuer(j, "jahr", "2027-05-10")).toBe(1000); expect(fuer(j, "jahr", "2025-05-10")).toBe(0);
    let s = 0; for (let m = 1; m <= 12; m++) s += Math.round(fuer(j, "monat", `2026-${String(m).padStart(2, "0")}-10`) * 100); expect(s).toBe(100000);
    expect(["2026-02-10", "2026-05-10", "2026-08-10"].map((a) => fuer(q, "quartal", a))).toEqual([100, 100, 0]); expect(fuer(q, "monat", "2026-03-10")).toBe(33.34);
    expect(expandRecurring([j], { bis: "2026-12-31" }).map((p) => [p.datum, p.betrag])).toEqual([["2026-03-31", 1000]]);
  });
});

describe("C6 und C4", () => {
  const T = (id, name, baustelle, tag = "2026-10-06") => ({ id, name, baustelle, date: new Date(`${tag}T12:00:00`), wi: 0, tag: "di", net: 480, wirk: { zaehlt: true } });
  it("C6 : 10 Personen auf A, eine auf B, 110 € : 100 und 10 statt 55 und 55 ; zwei Schichten derselben Person am Tag zählen einmal", () => {
    const all = [...Array.from({ length: 10 }, (_, i) => T("a" + i, "P" + i, "A")), T("a-zwei", "P0", "A"), T("b", "P11", "B")], geld = { all, lohnBy: {}, fuelBy: {}, erloes: {}, lohnTeileBy: {} };
    const st = { alleKosten: [{ id: "k", kategorie: "verwaltung", betrag: 110, datum: "2026-10-06", verteilungsregel: "pro_kopf_tag" }] }, r = () => Object.fromEntries(rentabilitaetGesamt({ geld: { ...geld }, st, periode: "monat", anker: "2026-10-15" }).zeilen.map((z) => [z.baustelle, z.kosten]));
    expect(r()).toEqual({ A: 100, B: 10 }); delete K["statistik:kosten_voll_1224"]; expect(r()).toEqual({ A: 55, B: 55 }); K["statistik:kosten_voll_1224"] = "an";
  });
  it("C4 : nach dem Abschluss beziffert, erfasst oder zurückgegeben : gezählt beim geschlossenen Monat ; offen oder vorher : nichts", () => {
    const zu = { "2026-10": { status: "geschlossen", geschlossenAm: "2026-11-05T10:00:00Z" }, "2026-09": { status: "offen", geschlossenAm: null } }, spaet = "2026-11-20T10:00:00Z", frueh = "2026-10-20T10:00:00Z";
    const n = nachAbschluss(kostenAenderungen({ fuhrpark: { ereignisse: [{ datum: "2026-10-03", kosten: 50, createdAt: frueh, kostenAm: spaet }, { datum: "2026-10-04", kosten: 50, createdAt: frueh }], kfzKosten: [{ datum: "2026-10-09", betrag: 5, createdAt: spaet }, { datum: "2026-09-09", betrag: 5, createdAt: spaet }] },
      material: { bewegungen: [{ typ: "ausgabe", artikelId: "i", menge: 2, baustelle: "A", ts: "2026-10-02T08:00:00Z" }, { typ: "rueckgabe", artikelId: "i", menge: 1, baustelle: "A", ts: spaet }] } }), zu);
    expect(n).toEqual({ "2026-10": 3 }); const st = { erfassung: { nachAbschluss: n } }; expect([geaendertNachAbschluss(st, "jahr", "2026-01-01").length, geaendertNachAbschluss(st, "monat", "2026-11-01").length]).toEqual([1, 0]);
    expect(nachAbschluss(kostenAenderungen({}), null)).toEqual({});
  });
});
