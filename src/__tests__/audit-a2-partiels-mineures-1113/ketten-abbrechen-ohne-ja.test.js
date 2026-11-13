// FAUTE-A2-partiels-14 (audit 13.11, mineure ; décision M1 07:48Z) — un dossier ouvert SANS aucun oui a son
// « Kette abbrechen » (fiche smart-vorschau-kette.md:43). Monde inventé.
import { describe, it, expect } from "vitest";
import { ketteAbbrechbar } from "../../modules/ketten/steuerung.js";

const schritt = (code, stand = "offen", extra = {}) => ({ code, stand, freigabe: null, ...extra });

describe("FAUTE-A2-partiels-14 · abbrechen sans oui", () => {
  it("dossier « vorbereitet » sans aucun oui → interruptible", () => {
    expect(ketteAbbrechbar({ id: "k", schritte: [schritt("a"), schritt("b", "zu_genehmigen")] })).toBe(true);
  });
  it("témoins : terminée, déjà interrompue, vide → non", () => {
    expect(ketteAbbrechbar({ id: "k", schritte: [schritt("a", "erledigt")] })).toBe(false);
    expect(ketteAbbrechbar({ id: "k", abgebrochen: { am: "x" }, schritte: [schritt("a")] })).toBe(false);
    expect(ketteAbbrechbar({ id: "k", schritte: [] })).toBe(false);
    expect(ketteAbbrechbar(null)).toBe(false);
  });
});
