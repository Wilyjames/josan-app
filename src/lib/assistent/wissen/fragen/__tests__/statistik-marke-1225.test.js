// S2 25.12.2026 — « ⇢wi-f35 … » liest dieselbe Zahl und dieselbe Zeit wie der Satz ohne Marke ; « im 4. Quartal 2026 » ist nicht das ganze Jahr ; ein einzelner Tag auch nicht.
import { it, expect } from "vitest"; import { fragenStellen } from "../index.js"; import { zeitenLesen } from "../statFrage1224.js";
const W = { data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Alba Testmann" }], kunden: [] }, weeks: [] }, jetzt: "2026-12-25T13:00:00Z" }, f = (q, drole = "chefin") => fragenStellen(q, { drole, person: { name: "Vera Beispiel" } }, W) || {}, key = (q, d) => ((f(q, d).frageGelesen || {}).stat || { zeiten: [] }).zeiten.map((p) => p.key);
it("mit Marke : Zahl und Zeit sind gelesen", () => {
  expect(key("⇢wi-f35 Wie viele Stunden wurden gearbeitet in KW 52")).toEqual(["woche:2026-12-21"]); expect(key("⇢wi-f35 Umsatz 2026 im Vergleich zu 2025")).toEqual(["jahr:2026", "jahr:2025"]);
  expect(f("⇢wi-f36 Krankheitstage im Dezember und im November", "verwaltung").frageGelesen.betrieb.zeiten.map((p) => p.key)).toEqual(["monat:2026-12", "monat:2026-11"]);
});
it("das Quartal mit Ziffer", () => {
  const z = { heute: "2026-12-25", monate: [] }, k = (t) => zeitenLesen(t, z).map((p) => p.key);
  expect(k("umsatz im 4 quartal 2026")).toEqual(["quartal:2026-4"]); expect(k("umsatz im 1 quartal")).toEqual(["quartal:2026-1"]); expect(k("umsatz im vierten quartal 2026")).toEqual(["quartal:2026-4"]); expect(key("Welche Baustellen haben im 4. Quartal 2026 den höchsten Umsatz")).toEqual(["quartal:2026-4"]);
});
it("ein Tag wird nie zum Jahr", () => { const s = "⇢wi-f35 Wie viele Stunden hat Alba Testmann am 22.12.2026 gearbeitet"; expect(key(s, "lohn")).toEqual([]); expect(f(s, "lohn").frage).toBe("wissen:frage_lohn-f24"); });
