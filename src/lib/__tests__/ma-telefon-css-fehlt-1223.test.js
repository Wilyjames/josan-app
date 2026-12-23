// MA-TELEFON 23.12.2026 — la feuille CSS d'un écran manque (hors ligne ou nouvelle version) : même cause, même mot que le module manquant.
import { it, expect } from "vitest";
import { istVeralteterChunk } from "../chunkFehler.js";
it("« Unable to preload CSS » est un fichier manquant, une autre erreur non", () => {
  expect(istVeralteterChunk(new Error("Unable to preload CSS for https://x/assets/TeamMaB1-abc.css"))).toBe(true);
  expect(istVeralteterChunk(new Error("Cannot read properties of undefined"))).toBe(false);
});
