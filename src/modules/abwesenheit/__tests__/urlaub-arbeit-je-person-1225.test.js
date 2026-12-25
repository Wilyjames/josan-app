// JOSAN · « Urlaub an Arbeitstagen » je Person (A6, 25.12.2026) : kein Tag geht verloren, zwei Gründe bleiben zwei Zeilen. Erfundene Namen.
import { describe, expect, it } from "vitest"; import { jePerson } from "../components/UrlaubArbeitHinweis.jsx";
const k = (name, datum, grund = "gearbeitet") => ({ name, datum, grund });
describe("je Person", () => {
  it("alle Tage, der erste und der letzte stimmen, die meisten zuerst", () => {
    const L = [k("Elif Übungsberg", "2026-07-14"), k("Dario Beispiel", "2026-07-31"), k("Dario Beispiel", "2026-07-13"), k("Dario Beispiel", "2026-07-20", "abgelehnt")], g = jePerson(L);
    expect(g.map((x) => [x.name, x.grund, x.tage])).toEqual([["Dario Beispiel", "gearbeitet", ["2026-07-13", "2026-07-31"]], ["Dario Beispiel", "abgelehnt", ["2026-07-20"]], ["Elif Übungsberg", "gearbeitet", ["2026-07-14"]]]);
    expect(g.reduce((n, x) => n + x.tage.length, 0)).toBe(L.length); expect(jePerson([])).toEqual([]);
  });
});
