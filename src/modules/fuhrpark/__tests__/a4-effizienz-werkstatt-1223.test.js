// A4 · 23.12.2026 — la carte d'une voiture à l'atelier n'est pas « Unwirtschaftlich » (même loi que R33 pour la liste).
import { it, expect } from "vitest";
import { effizienzAnzeige } from "../effizienz.js";
const d = { periodeTage: 23, einsatzTage: 0, neuImMonat: false };
it("Werkstatt: nicht bewertet; verfügbar und ungenutzt: weiter unwirtschaftlich", () => {
  expect(effizienzAnzeige({ id: "a", status: "werkstatt" }, d)).toMatchObject({ wort: "Nicht bewertet", summe: 0, punkte: [{ p: 0, grund: "steht in der Werkstatt" }], luecken: [] });
  expect(effizienzAnzeige({ id: "a", status: "verfuegbar" }, d)).toMatchObject({ wort: "Unwirtschaftlich", summe: -25 });
});
