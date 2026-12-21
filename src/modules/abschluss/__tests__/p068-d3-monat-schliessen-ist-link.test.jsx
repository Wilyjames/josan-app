// P068-D3 (parcours 068) : « 🔒 Monat schließen — Öffnen in Lohn-Monat » était
// un texte. Il devient un renvoi cliquable (goto("lohnauto")) quand l'écran
// reçoit `goto`, comme le renvoi des points ouverts du même fichier ; sans
// `goto`, le texte reste. Aucun droit ajouté ni retiré : `goto` garde sa porte.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const SRC = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "components", "MonatsAbschluss.jsx"), "utf8");

describe("P068-D3 · le renvoi vers le Lohn-Monat s'ouvre", () => {
  it("la ligne « Öffnen in Lohn-Monat » est un bouton qui appelle goto(\"lohnauto\")", () => {
    const zeile = SRC.split("\n").find((l) => l.includes('{tt("Öffnen in")} {tt("Lohn-Monat")}'));
    expect(zeile, "la ligne du renvoi existe").toBeTruthy();
    expect(zeile).toMatch(/<button[^>]*onClick=\{\(\) => goto\("lohnauto"(, \{ tab: "monat", monat \})?\)\}/);   // m1/ba-04 (geste terrain A1) : le renvoi garde le mois — le fait gardé (un bouton vers le Lohn-Monat) ne change pas
  });
});
