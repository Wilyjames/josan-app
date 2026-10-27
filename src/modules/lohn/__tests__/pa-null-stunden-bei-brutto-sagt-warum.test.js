// ============================================================
//  27.10.2026 · BEFUND DU STAGING-SMOKE RELEASE 2 (Koordination) — « Lohn,
//  Monat 10/2026 : 0 h Stunden bei 9 897,60 € Brutto ».
//  Zwei Ursachen, beide im Prüfassistenten und keine in der Rechnung :
//  ① die Kachel « Stunden » zählte nur die Einsatz-Minuten (`netMin`), der
//    Brutto daneben aber auch die bezahlten Abwesenheiten (`katBetrag`,
//    Urlaub/Krank/UP) : ein Monat voller Urlaub las « 0 h » neben einem
//    Brutto — die Stunden dazu standen nirgends ;
//  ② seit D2 (Stichtag 01.10.2026) wartet eine vergangene Schicht ohne
//    Durchführungs-Konstat und ohne Ist-Zeit auf ihre Entscheidung und wird
//    nicht bezahlt. Der Prüfassistent sagte nicht, WIE VIELE — die 0 h
//    blieben ohne Grund.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { berechneLohnMonat, konstatOffenImMonat } from "../logic.js";
import { lohnZeilenAus, lohnSimulation } from "../pruefassistent.js";
import { statusWirkung } from "../../../lib/lohn.js";

const NAME = "P-PA-0H";
const SD = { mitarbeiter: [{ id: "u1", name: NAME, vertrag: "vollzeit_168" }], loehne: { u1: { std: 15 } } };
const schicht = (tagImOkt, { offen }) => {
  const monday = new Date(2026, 9, tagImOkt - 1); const date = new Date(2026, 9, tagImOkt);
  return { id: "s" + tagImOkt, name: NAME, date, monday, tag: 1, funktion: "100 SI", von: "07:00", bis: "15:00", net: 450,
    uhrzeit: "07:00-15:00", baustelle: "B", status: "", wirk: statusWirkung(""), durchgefuehrt: !offen, konstatOffen: offen };
};
const URLAUB = new Map([[NAME.toLowerCase(), [
  { datum: "2026-10-05", kuerzel: "Urlaub", stunden: 8 }, { datum: "2026-10-06", kuerzel: "Urlaub", stunden: 8 }]]]);

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-27T10:00:00.000Z")); });
afterEach(() => vi.useRealTimers());

describe("0 h neben einem Brutto sagt, warum", () => {
  it("① die bezahlten Abwesenheitsstunden stehen neben den Einsatzstunden", () => {
    const res = berechneLohnMonat({ einsaetze: [schicht(13, { offen: true })], sd: SD, konfig: {}, monat: "2026-10",
      kategorienJeMa: new Map([...URLAUB].map(([k, v]) => [k, v])) });
    const sim = lohnSimulation({ zeilen: lohnZeilenAus({ res, vorschuesse: [], kraftstoff: [], sd: SD }) });
    expect(sim.brutto).toBe(240);
    expect(sim.stunden).toBe(0);
    expect(sim.abwesenheitStunden).toBe(16);
  });
  it("② die Schichten, die auf ihren Konstat warten, werden gezählt — mit derselben Regel wie die Abrechnung", () => {
    const ein = [schicht(13, { offen: true }), schicht(14, { offen: true }), schicht(15, { offen: false })];
    expect(konstatOffenImMonat({ einsaetze: ein, monat: "2026-10" })).toBe(2);
    // eine Ist-Zeit reicht, sie zu bezahlen (D2) : dann wartet sie nicht mehr
    expect(konstatOffenImMonat({ einsaetze: ein, monat: "2026-10", ist: { s13: { von: "07:00", bis: "15:00", st: "ok" } } })).toBe(1);
    expect(konstatOffenImMonat({ einsaetze: ein, monat: "2026-09" })).toBe(0);
  });
});
