// A3-PERSONAL (23.12.2026) — ein im Dezember zugesagter Januar-Urlaub ist an der Zeile zu sehen und die Meldung nennt das Konto. Erfundene Daten.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { urlaubVoraus, vorausZusatz } from "../urlaubVoraus1223.js";
import { UrlaubVoraus } from "../components/UrlaubVoraus.jsx";

const eintrag = (tageListe, halb) => ({ tageListe, ...(halb ? { halb: true } : {}) });
describe("A3 · Urlaub im Voraus", () => {
  it("zeigt nur Jahre nach dem Kontojahr", () => {
    expect(urlaubVoraus({ jahr: 2026, genommenJahre: { 2025: 3, 2026: 1, 2028: 2, 2027: 5, 2029: 0 } })).toEqual([{ jahr: 2027, tage: 5 }, { jahr: 2028, tage: 2 }]);
    for (const k of [null, {}, { jahr: 2026 }, { genommenJahre: { 2027: 5 } }]) { expect(urlaubVoraus(k)).toEqual([]); expect(renderToStaticMarkup(<UrlaubVoraus konto={k} />)).toBe(""); }
    expect(renderToStaticMarkup(<UrlaubVoraus konto={{ jahr: 2026, genommenJahre: { 2027: 4.5 } }} />)).toContain("+4,5 für 2027");
  });
  it("die Meldung nennt das Konto, das die Tage trägt", () => {
    const k = { jahr: 2026, gebuchteAntraege: { a: eintrag(["2026-12-28"]), b: eintrag(["2027-01-18", "2027-01-19"]), c: eintrag(["2026-12-31", "2027-01-04", "2027-01-05"]), d: eintrag(["2026-12-31", "2027-01-04"], true) } };
    expect(vorausZusatz(k, "a")).toBe(""); expect(vorausZusatz(k, "x")).toBe(""); expect(vorausZusatz(null, "a")).toBe("");
    expect(vorausZusatz(k, "b")).toBe(" · Konto 2027");
    expect(vorausZusatz(k, "c")).toBe(" · davon 2 vom Konto 2027");
    expect(vorausZusatz(k, "d")).toBe(" · davon 0,5 vom Konto 2027");
  });
});
