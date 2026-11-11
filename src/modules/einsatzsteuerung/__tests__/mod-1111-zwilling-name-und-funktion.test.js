// ============================================================
//  11.11.2026 · AUDIT einsatzsteuerung — F7. AU ZWILLING, POSER UN NOM PUIS
//  UNE FONCTION SUR LA MÊME CELLULE PERDAIT L'UN DES DEUX. La fusion « la
//  dernière action gagne » (u6-1 F7) se faisait par cellule sans regarder
//  l'art : `zuweisen` (le nom) et `funktion` (la fonction) écrivent deux
//  champs différents, et App.jsx les empile sous la même clé.
// ============================================================
import { describe, it, expect } from "vitest";
import { AKTION_ART, simulationAnlegen, betroffeneZellen } from "../logic.js";

const Z = { bi: 0, pi: 1, tag: 2 };
describe("Zwilling — le nom et la fonction d'une même cellule sont deux changements", () => {
  it("nom puis fonction : les deux restent", () => {
    const sim = simulationAnlegen({ aktionen: [
      { art: AKTION_ART.ZUWEISEN, ...Z, wert: "Anna Muster", vorher: "" },
      { art: AKTION_ART.FUNKTION, ...Z, wert: "150 SA", vorher: "" }] });
    expect(sim.aktionen.map((a) => [a.art, a.wert])).toEqual([[AKTION_ART.ZUWEISEN, "Anna Muster"], [AKTION_ART.FUNKTION, "150 SA"]]);
  });
  it("fonction puis nom : les deux restent, et la cellule n'est comptée qu'une fois", () => {
    const sim = simulationAnlegen({ aktionen: [
      { art: AKTION_ART.FUNKTION, ...Z, wert: "150 SA", vorher: "" },
      { art: AKTION_ART.ZUWEISEN, ...Z, wert: "Anna Muster", vorher: "" }] });
    expect(sim.aktionen).toHaveLength(2);
    expect(new Set(betroffeneZellen(sim)).size).toBe(1);
  });
  it("la règle d'avant tient par champ : deux noms → le dernier ; nom puis retrait → le retrait ; deux fonctions → la dernière", () => {
    const sim = simulationAnlegen({ aktionen: [
      { art: AKTION_ART.ZUWEISEN, ...Z, wert: "Anna Muster", vorher: "Bernd Beispiel" },
      { art: AKTION_ART.FUNKTION, ...Z, wert: "100 SI", vorher: "Bernd Beispiel" },
      { art: AKTION_ART.ENTFERNEN, ...Z, wert: "", vorher: "Anna Muster" },
      { art: AKTION_ART.FUNKTION, ...Z, wert: "150 SA", vorher: "Anna Muster" }] });
    expect(sim.aktionen.map((a) => [a.art, a.wert, a.vorher])).toEqual([
      [AKTION_ART.ENTFERNEN, "", "Bernd Beispiel"], [AKTION_ART.FUNKTION, "150 SA", "Bernd Beispiel"]]);
  });
});
