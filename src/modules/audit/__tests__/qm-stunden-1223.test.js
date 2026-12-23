// « Stunden ohne Leistungsnachweis ». Erfundene Baustellen und Personen.
import { describe, it, expect } from "vitest";
import { qmStundenOhneLn } from "../qmStunden.js";
const HEUTE = "2026-11-05", lt = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" }, lp = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const block = (name, tage, x = {}) => ({ addr: "", titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? name : "")), mat: [], days: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { ...lt, uhrzeit: "07:00-15:00", kunde: "Übung", sid: `${name}-${d}`, ...x } : lt)), pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { ...lp, funktion: "100 SI", gemeldet: "Person A" } : lp)) }] });
const W = (tag, monday, blocks) => ({ tag, monday: monday + "T00:00:00.000Z", blocks }), voll = { weeks: [W("KW44", "2026-10-26", [block("Nord", [0])]), W("KW45", "2026-11-02", [block("Nord", [0, 1, 4]), block("Süd", [1])])], lnState: {}, dokumente: [], heute: HEUTE };
describe("Stunden ohne Leistungsnachweis", () => {
  it("zählt beendete Schichten ohne Nachweis, die Vorwoche daneben ; morgen zählt nicht", () => expect(qmStundenOhneLn(voll)).toMatchObject({ wert: 22.5, vorwoche: 7.5 }));
  it("ein bestätigter Leistungszeitraum und das Kreuz im Plan decken", () => {
    expect(qmStundenOhneLn({ ...voll, lnState: { "KW45|0|box": { bestaetigt: true } } })).toMatchObject({ wert: 7.5, vorwoche: 7.5 });
    expect(qmStundenOhneLn({ ...voll, weeks: [W("KW45", "2026-11-02", [block("Nord", [0, 1], { ln: "x" })])] })).toMatchObject({ wert: 0, vorwoche: null });
  });
  it("ein unterschriebener digitaler Nachweis deckt, ein offener nicht", () => {
    const d = (x) => [{ id: "d", vorlage: "LNW-1", version: 1, sids: ["Süd-1"], unterschriften: [], erstelltAm: "2026-11-03T16:00:00Z", ...x }];
    expect(qmStundenOhneLn({ ...voll, dokumente: d({ zustand: "unterschrieben", unterschriften: [{ zone: "kunde" }] }) }).wert).toBe(15); expect(qmStundenOhneLn({ ...voll, dokumente: d({ zustand: "gesendet" }) }).wert).toBe(22.5);
  });
  it("nicht gelesen ist nie 0", () => { for (const x of [{ weeks: null }, { lnState: null }, { dokumente: null }]) expect(qmStundenOhneLn({ ...voll, ...x })).toMatchObject({ wert: null, leer: "nicht gelesen" }); expect(qmStundenOhneLn({ ...voll, weeks: [] }).wert).toBe(null); });
  it("ohne Uhrzeit wird nichts erfunden", () => expect(qmStundenOhneLn({ ...voll, weeks: [W("KW45", "2026-11-02", [block("Nord", [0], { uhrzeit: "", marken: { geplant: true } })])] }).wert === 0).toBe(false));
});
