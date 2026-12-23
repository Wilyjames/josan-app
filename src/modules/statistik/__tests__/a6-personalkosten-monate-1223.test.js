// A6 (23.12.2026) — Personalkosten im Planspiel : im laufenden Jahr nur bis zum letzten abgeschlossenen Monat, und nie als Kosten des Jahres. Erfundene Zahlen.
import { describe, expect, it } from "vitest";
import { arbeitGrund, jahrAus, monateVollstaendig } from "../personalkostenSumme1223.js";
import { jahresSumme } from "../baustellenKosten1222.js";
import { zeilenZusammen } from "../../planspiel1215/host/wirtschaftModell1222.js";
import { ergebnisObjekt } from "../../planspiel1215/lesen/innen/modell1222/domaenen/finanzen.js";

const D = (stand) => [{ baustelle: "Nord", summe_ct: 1234500, gezeigt: true, stand }, { baustelle: "Süd", summe_ct: null, gezeigt: false, stand }];
const laufend = jahrAus(D("2026-10,2026-11"), { jahr: "2026", monat: "2026-12" });
describe("das laufende Jahr", () => {
  it("die Summe ist ein Teil : kein Betrag der Baustelle, sondern « bis November »", () => {
    expect(laufend).toEqual({ _verborgen: ["Süd"], _bisher: { Nord: 1234500 }, _bis: "2026-11", _monate: ["2026-10", "2026-11"] });
    expect(arbeitGrund(laufend, " Nord ")).toEqual({ arbeitVerborgen: true, arbeitBisher: { ct: 1234500, bis: "2026-11" } });
    expect([arbeitGrund(laufend, "Süd"), arbeitGrund(laufend, "Ost"), arbeitGrund(null, "Ost")]).toEqual([{ arbeitVerborgen: true }, {}, {}]);
  });
  it("die Seite nennt Betrag und Monat, kein Gesamtbetrag", () => {
    const z = { baustelle: "Nord", anzahl: 3, kosten: 5, erloes: 0, _ct: { kosten: 500, erloes: 0 }, arbeitFehlt: true, ...arbeitGrund(laufend, "Nord") }, r = zeilenZusammen([{ jahr: "2026", zeilen: [z] }])[0];
    expect(r).toMatchObject({ kosten: null, arbeitVerborgen: true, arbeitBisher: { ct: 1234500, bis: "2026-11" } });
    const t = JSON.stringify(ergebnisObjekt({ q: {}, bau: () => null, geste: () => null }, { baustelle: "Nord", urteil: "unbekannt", kostenFehlen: true, nichtEinzeln: true, zeitraum: "Jahr 2026", arbeitBisher: r.arbeitBisher }, { alle: true }));
    expect(t).toMatch(/Personalkosten bis November 2026: 12\.345,00\s€/); expect(t).not.toContain("nicht einzeln gezeigt");
  });
});
describe("ein fertiges Jahr", () => {
  const a = jahrAus(D("2025-10,2025-12"), { jahr: "2025", monat: "2026-12" });
  it("die Summe zählt ; fehlt ein Monat mit Schichten in der Ablage, gilt nichts", () => {
    expect(a.Nord).toBe(1234500); expect(jahresSumme({ 2025: a }, "2025", ["2025-10", "2025-12"])).toBe(a); expect(jahresSumme({ 2025: a }, "2025", ["2025-10", "2025-11", "2025-12"])).toBe(null);
    expect(monateVollstaendig(laufend, ["2026-10", "2026-11", "2026-12"], "2026-12")).toBe(true); expect(monateVollstaendig({ Nord: 1 }, ["2025-01"])).toBe(true);
  });
});
