// Test final 11.08 — « Grund (optional) (optional) », vu à l'écran.
// La boîte ajoutait sa mention à un libellé qui la portait déjà.
import { describe, it, expect } from "vitest";
import { labelZusatz } from "../bestaetigenLabel.js";

describe("labelZusatz · la boîte ne répète pas ce que le libellé a déjà dit", () => {
  it("le libellé porte déjà « (optional) » → rien n'est ajouté", () => {
    expect(labelZusatz("Grund (optional)", false)).toBe("");
  });

  it("le cas réel de PraesenzKontrolle — mention noyée dans une phrase", () => {
    expect(labelZusatz("Bemerkung zum Abschluss? (optional — kommt in den Verlauf)", false)).toBe("");
  });

  it("libellé nu → la mention est ajoutée, comme avant", () => {
    expect(labelZusatz("Bemerkung", false)).toBe(" (optional)");
  });

  it("obligatoire : le libellé dit déjà « (Pflicht) » → pas d'astérisque en plus", () => {
    expect(labelZusatz("Grund für das Zurücksetzen (Pflicht)", true)).toBe("");
    expect(labelZusatz("Motiv (Pflicht)", true)).toBe("");
  });

  it("obligatoire, libellé nu → l'astérisque revient", () => {
    expect(labelZusatz("Grund", true)).toBe(" *");
  });

  it("les traductions comptent : l'app parle six langues", () => {
    expect(labelZusatz("Motif (facultatif)", false)).toBe("");
    expect(labelZusatz("Note (optionnel)", false)).toBe("");
    expect(labelZusatz("Sebep (zorunlu)", true)).toBe("");
  });

  it("libellé vide ou absent ne jette pas", () => {
    expect(labelZusatz(undefined, false)).toBe(" (optional)");
    expect(labelZusatz(null, true)).toBe(" *");
    expect(labelZusatz("", false)).toBe(" (optional)");
  });

  it("jamais deux fois la même mention — la faute d'origine", () => {
    for (const l of ["Grund (optional)", "Bemerkung (optional — Verlauf)"])
      expect((l + labelZusatz(l, false)).match(/optional/gi).length,
        `« ${l} » ne doit annoncer « optional » qu'une seule fois`).toBe(1);
  });
});
