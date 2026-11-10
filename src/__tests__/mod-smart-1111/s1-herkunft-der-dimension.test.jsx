// ============================================================
//  AUDIT D'UN DOMAINE · smart · 11.11.2026 — S1 : « Warum? » d'une dimension de la Lage : la provenance dit le nombre que la pastille montre.
//  Banc de COMPORTEMENT (la fonction est jouée, le composant monté) ; monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { herkunftVon, HERKUNFT_ART, HERKUNFT_STAND } from "../../lib/smart/herkunft.js";

describe("S1 · la provenance d'une dimension de la Lage", () => {
  const lage = { gelesen: true, dimensionen: [
    { id: "kompass", wort: "Kompass", ic: "", satz: "", zahl: 7, grund: null, ziel: null },
    { id: "zwilling", wort: "Zwilling", ic: "", satz: "", zahl: null, grund: "Der Speicher des Geräts hat nicht geantwortet.", ziel: null },
  ] };
  it("appelée par l'identifiant (comme l'écran), elle rend le nombre de la Lage, mesuré", () => {
    const h = herkunftVon(HERKUNFT_ART.LAGE_DIMENSION, { dimension: "kompass", lage });
    expect(h.stand).toBe(HERKUNFT_STAND.GEMESSEN);
    expect(h.wert).toBe(7);
    expect(h.quellen[0].name).toBe("Gemeinsame Warteschlange");
  });
  it("le motif d'une dimension muette reste celui de la Lage", () => {
    const h = herkunftVon(HERKUNFT_ART.LAGE_DIMENSION, { dimension: "zwilling", lage });
    expect(h.stand).toBe(HERKUNFT_STAND.NICHT_GEMESSEN);
    expect(h.grund).toBe("Der Speicher des Geräts hat nicht geantwortet.");
  });
  it("un identifiant inconnu ne fabrique pas de provenance", () => {
    expect(herkunftVon(HERKUNFT_ART.LAGE_DIMENSION, { dimension: "erfunden", lage })).toBeNull();
  });
  it("l'objet entier (contrat d'origine) passe toujours", () => {
    const h = herkunftVon(HERKUNFT_ART.LAGE_DIMENSION, { dimension: lage.dimensionen[0], lage });
    expect(h.wert).toBe(7);
  });
});
