// ============================================================
//  BUGS-947 / L10 · S129-7 — `+null` VAUT 0, ET LA CELLULE 0/0 EST REELLE.
//
//  `aktion()` est la porte des simulations : une action nomme EXACTEMENT la
//  cellule qu'elle touche. Elle lisait ses trois rangs avec
//  `Number.isInteger(+x) && +x >= 0`. En JavaScript `+null`, `+""`, `+[]` et
//  `+false` valent 0, et `+true` vaut 1 : une action sans `bi`, avec une
//  valeur vide ou un drapeau a la place d'un rang passait la porte et visait
//  la cellule 0/0 — ou 0/0/1 — du plan reel. On retirait donc quelqu'un d'une
//  case que personne n'avait nommee, et la simulation se croyait exacte.
//
//  Doctrine du bloc (logic.js, « ce qu'on ne sait plus n'autorise rien ») :
//  une cellule mal nommee n'est pas une cellule.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { aktion, AKTION_ART } from "../../../modules/einsatzsteuerung/logic.js";

const bon = { art: AKTION_ART.ENTFERNEN, bi: 1, pi: 2, tag: 3 };

describe("S129-7 · seul un entier nomme une cellule", () => {
  it("refuse le vide, le nul et le drapeau a la place d'un rang", () => {
    for (const mauvais of [null, undefined, "", "  ", true, false, [], {}, "x", "1.5", "-1", NaN]) {
      expect(aktion({ ...bon, bi: mauvais })).toBeNull();
      expect(aktion({ ...bon, pi: mauvais })).toBeNull();
      expect(aktion({ ...bon, tag: mauvais })).toBeNull();
    }
  });

  it("accepte encore les trois rangs, nombre ou chiffres ecrits", () => {
    expect(aktion(bon)).toEqual({ art: "entfernen", bi: 1, pi: 2, tag: 3, wert: "", vorher: "" });
    expect(aktion({ ...bon, bi: "0", pi: "0", tag: "0" }))
      .toEqual({ art: "entfernen", bi: 0, pi: 0, tag: 0, wert: "", vorher: "" });
  });

  it("la cellule 0/0/0 reste nommable quand elle est VRAIMENT nommee", () => {
    expect(aktion({ art: AKTION_ART.ZUWEISEN, bi: 0, pi: 0, tag: 0, wert: "Max Beispiel" }))
      .toEqual({ art: "zuweisen", bi: 0, pi: 0, tag: 0, wert: "Max Beispiel", vorher: "" });
  });
});
