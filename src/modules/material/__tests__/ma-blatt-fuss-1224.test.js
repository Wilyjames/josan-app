// A4 24.12 : dans les feuilles Material du Mitarbeiter, le dernier bouton reste à l'écran et la raison d'un bouton gris se lit juste au-dessus.
import { readFileSync } from "node:fs"; import { expect, it } from "vitest";
const css = readFileSync(new URL("../../ma-design/ma-shell.css", import.meta.url), "utf8");
it("« Zur Prüfung senden », « Mitnehmen », « Verlust melden » : collés en bas, la raison avant le bouton", () => {
  expect(css).toMatch(/\.maapp \.ma-mat-sheet \.fp-form>\.ma-mat-form-error\{order:1\}/);
  expect(css).toMatch(/\.maapp \.ma-mat-sheet \.fp-form>\.kf-lt-akt\{order:2;position:sticky;bottom:0;/);
  expect(css).toMatch(/\.maapp \.ma-mat-sheet>\.modal-b>\.btn-prim\{position:sticky;bottom:0;/);
});
