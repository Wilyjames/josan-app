import { describe, it, expect } from "vitest";
import { mangelDerWoche } from "../mangel.js";
const W = "2026-12-28", w = { montag: W, gesagt: true, fehlen: 14, funktionen: [{ code: "150", kurz: "SA", fehlen: 9 }, { code: "100", kurz: "SI", fehlen: 5 }, { code: "200", kurz: "HELFER", fehlen: 0 }], koenntenNoch: [{ maId: "a", grund: "schein_fehlt" }, { maId: "a", grund: "schein_fehlt" }, { maId: "b", grund: "nachweis" }] };
const rechne = (mangel) => mangelDerWoche({ woche: W }, { prognose: () => ({ mangel }) });
describe("Wer ist da? : was fehlt", () => {
  it("dieselbe Zahl wie der Zwilling, in ganzen Worten", () => { const m = rechne([w]); expect(m.summe).toBe(14); expect(m.jeFunktion.map((f) => `${f.anzahl} ${f.funktion}`)).toEqual(["9 Sakra", "5 Sicherungsposten"]); expect(m.noch).toBe("1 da, aber ohne passende Funktion"); });
  it("niemand hat etwas gesagt, oder nicht gerechnet : die Feuille schweigt", () => { expect(rechne([{ ...w, gesagt: false }])).toBeNull(); expect(rechne([{ ...w, montag: "2027-01-04" }])).toBeNull(); expect(rechne(undefined)).toBeNull(); });
});
