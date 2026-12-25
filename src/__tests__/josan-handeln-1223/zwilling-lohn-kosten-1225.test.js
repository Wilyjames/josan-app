// A6, 25.12.2026 — der Zwilling neben « ohne Satz » (Lohn), Kosten ohne Baustelle und Schutzkleidung unter Mindestbestand : jede Kennung findet ihren Knopf, nur für das Profil mit dem Recht.
import { expect, it } from "vitest"; import { satzAb } from "../../modules/lohn/components/SatzFehltHier.jsx"; import { offenIn } from "../../modules/verwaltung/components/KostenOffenHier.jsx"; import { loesungenFuer } from "../../lib/zwilling/loesen/register.js"; import { dingeRein } from "../../lib/zwilling/loesen/vertrag.js";
const ids = (u, d, drole) => loesungenFuer(u, dingeRein([d]), { drole, name: "Muster", schreibRechte: null, jetzt: new Date() }).map((l) => (l.loesung || l).id);
it("der Erste des Monats, in dem der Satz zuerst fehlt", () => { expect(satzAb([{ date: "2026-12-14" }, { date: "2026-12-02" }])).toBe("2026-12-01"); expect(satzAb([{ date: new Date(2026, 10, 3) }])).toBe("2026-11-01"); expect(satzAb([])).toBe(""); });
it("nur offene Kosten aus dieser Liste, mit ihrem Namen", () => { expect(offenIn([{ id: 1 }, { id: 2 }], [{ id: 2, bezeichnung: "Bohrer" }, { id: 3, bezeichnung: "Seil" }])).toEqual([{ id: "kosten:2", name: "Bohrer" }]); expect(offenIn([], null)).toEqual([]); });
it("jede Sache hat ihren Knopf", () => {
  expect(ids("lohn", { id: "lohnschritt:satz:m1:2026-12-01", name: "Max Muster", grund: "Stundensatz fehlt" }, "lohn")).toContain("lohn-satz-person");
  expect(ids("bestand", { id: "psa:a1", name: "Helm", grund: "Bestand unter Mindestbestand" }, "verwaltung")).toContain("bestand-psa-bestellt");
  expect(ids("zuordnung", { id: "kosten:2", name: "Bohrer" }, "chefin")).toContain("zuordnung-ort");
});
it("ohne Recht nur : als Aufgabe weitergeben", () => { expect(ids("lohn", { id: "lohnschritt:satz:m1:2026-12-01", name: "Max Muster" }, "kraftstoff")).toEqual(["aufgabe-lohn"]); });
