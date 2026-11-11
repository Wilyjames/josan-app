// M1.r24 · lot 6 — src/lib/kollisionsText.js:105 (kopierText)
// « Kopieren » d'une saisie mise de côté coupe le JSON à KOPIER_GRENZE unités UTF-16 (`j.slice(0, grenze)`).
// Quand la coupe tombe au milieu d'un émoji (paire de substitution), le presse-papiers reçoit une demi-paire :
// collée dans un message, elle s'affiche « � ». Même faute que serverWertKurz (audit mod-lib T8, corrigée là
// seulement) ; ici elle est restée.
import { describe, it, expect } from "vitest";
import { kopierText } from "../../lib/kollisionsText.js";

const halbesPaar = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;

describe("kollisionsText · kopierText schneidet nie mitten in ein Emoji", () => {
  it("die Kürzung fällt auf ein Emoji : kein halbes Zeichenpaar im kopierten Text", () => {
    const grenze = 10;
    const json = "123456789" + "👷" + "weiter und weiter";   // das Emoji belegt die Einheiten 9 und 10
    const text = kopierText([{ key: "state:msgs", json }], grenze);
    expect(text).toContain("gekürzt");
    expect(halbesPaar.test(text), "kein halbes Ersatzzeichen-Paar").toBe(false);
  });
});
