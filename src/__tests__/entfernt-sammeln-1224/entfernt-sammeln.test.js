// Fünf Tage auf einmal gelöscht : eine Meldung mit der Zahl (SMART-2, 24.12.2026). Erfundene Namen.
import { it, expect } from "vitest"; import { schichtAenderungsImpakt } from "../../lib/impakt.js"; import { entferntSammler } from "../../lib/entferntSammeln1224.js";
const imp = (name, i, mehr = {}) => schichtAenderungsImpakt({ name, baustelle: "Probestadt", datum: `2026-12-2${i}`, zustand: { bestaetigt: true, ...mehr } }), t = (s) => s;
const spielen = async (l) => { const m = entferntSammler(), aus = []; for (const [n, x] of l) m(n, x, (text, art) => aus.push([text, art]), t); const wartet = m.wartet(); await Promise.resolve(); return { aus, wartet, danach: m.wartet() }; };
it("fünf Tage, eine Meldung ; jede Folge einmal", async () => {
  const r = await spielen([1, 2, 3, 4, 5].map((i) => ["Ida Beispiel", imp("Ida Beispiel", i, { unterkunft: i > 2, materialGeplant: i })])); expect(r).toMatchObject({ wartet: true, danach: false }); expect(r.aus).toEqual([["Ida Beispiel aus 5 Schichten entfernt. Bestätigungen und Stunden dieser Schichten zählen nicht mehr · Material-Bedarf prüfen · Unterkunft: Kapazität prüfen", "warn"]]);
});
it("ein Tag : Wort für Wort wie vorher ; viele Personen : die Zahl", async () => {
  expect((await spielen([["Ida Beispiel", imp("Ida Beispiel", 1)]])).aus).toEqual([["Ida Beispiel aus Probestadt am 21.12.2026 entfernt — Bestätigung von Ida Beispiel wird hinfällig · Stunden von Ida Beispiel zählen für diese Schicht nicht mehr", "warn"]]);
  expect((await spielen(["A", "B", "C", "D"].map((n) => [n, imp(n, 1)]))).aus[0][0]).toMatch(/^4 Personen aus 4 Schichten entfernt\./);
});
it("zwei Gesten nacheinander : zwei Meldungen", async () => { const m = entferntSammler(), aus = []; m("A", imp("A", 1), (x) => aus.push(x), t); await Promise.resolve(); m("A", imp("A", 2), (x) => aus.push(x), t); await Promise.resolve(); expect(aus).toHaveLength(2); });
