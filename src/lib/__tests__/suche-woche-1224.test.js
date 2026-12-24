// S1 (24.12.2026) — eine gefundene Baustelle öffnet die Woche, die heute am nächsten liegt. Daten erfunden.
import { describe, it, expect } from "vitest";
import { sucheAlles, wochenAbstand } from "../globalSuche.js";
const w = (tag, anr = "A-1") => ({ tag, blocks: [{ titles: ["Leer"], addr: "", days: [] }, { titles: ["Testdorf BÜ"], addr: "Gleis 1", days: [{ anr }] }] }), jetzt = new Date("2026-12-24T11:00:00Z");
const treffer = (weeks) => { const l = sucheAlles("testdorf", { weeks, allow: ["plan"], jetzt }); expect(l).toHaveLength(1); return l[0]; };
describe("Suche : die Woche der Baustelle", () => {
  it("die laufende Woche, nicht die älteste", () => expect(treffer([w("28.09-04.10.26"), w("21.12-27.12.26"), w("28.12-03.01.27")]).ziel).toEqual({ weekTag: "21.12-27.12.26", bi: 1 }));
  it("nicht in dieser Woche : die nächste kommende", () => expect(treffer([w("14.12-20.12.26"), w("28.12-03.01.27"), w("11.01-17.01.27")]).ziel.weekTag).toBe("28.12-03.01.27"));
  it("nur Vergangenes : die letzte Woche, mit ihrer A-Nummer", () => { const z = treffer([w("28.09-04.10.26", "A-1"), w("14.12-20.12.26", "A-2")]); expect(z.ziel.weekTag).toBe("14.12-20.12.26"); expect(z.sub).toMatch(/A-2/); });
  it("Sonntag spät und Montag früh in Berlin", () => { expect(wochenAbstand("21.12-27.12.26", new Date("2026-12-27T22:30:00Z"))).toBe(0); expect(wochenAbstand("28.12-03.01.27", new Date("2026-12-27T23:30:00Z"))).toBe(0); expect(wochenAbstand("kaputt", jetzt)).toBe(Infinity); });
});
