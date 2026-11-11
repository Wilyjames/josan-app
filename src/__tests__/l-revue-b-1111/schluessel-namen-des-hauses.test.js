// l-revue-b (11.11.2026) · revue de src/lib/kollisionsText.js — la Leiste montrait
// « state:fuelreq », « state:sonstige_antraege »… à un Mitarbeiter dont l'Antrag
// attend hors ligne. Chaque nom est celui que l'écran donne déjà à la donnée.
import { describe, it, expect } from "vitest";
import { schluesselText } from "../../lib/kollisionsText.js";

const NAMEN = {
  "state:fuelreq": "Kraftstoff-Anfragen", "state:sonstige_antraege": "Sonstige Anträge", "state:dokumente": "Dokumente",
  "state:fahrgemeinschaften": "Fahrgemeinschaften", "state:notation": "Bewertungen", "state:ln_postfach": "LN-Postfach",
  "state:koordination": "Koordination",
};
describe("les clés écrites par un Mitarbeiter ont un nom de la maison", () => {
  for (const [k, name] of Object.entries(NAMEN))
    it(`${k} → « ${name} »`, () => { expect(schluesselText(k).text).toBe(name); expect(schluesselText(k).roh).toBe(k); });
  it("témoin : une clé inconnue garde la convention `text === roh` (kollisionsMeldung s'y fie)", () => {
    expect(schluesselText("state:xyz").text).toBe("state:xyz");
  });
});
