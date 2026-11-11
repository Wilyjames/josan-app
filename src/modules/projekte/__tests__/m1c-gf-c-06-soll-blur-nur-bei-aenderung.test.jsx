// M1.c-projekte (11.11.2026) — PR-gf-c-06 (M2.p-gf-c, collisions).
//  Projekte › Projekt › SOLL : « Personal (Soll, frei) », « Anforderungen der Maßnahme (frei) » et
//  « Material (Soll) » sont des champs libres non contrôlés dont le `onBlur` écrivait TOUJOURS la valeur
//  du champ. A traverse le champ au Tab sans rien taper : son ancien texte écrasait celui que B venait
//  d'enregistrer (la garde `unveraendert` de `aendern` compare au magasin, pas à ce que A voyait).
//  Attendu : un champ que personne n'a touché n'écrit rien ; un champ modifié écrit comme avant.
//  Banc de COMPORTEMENT : les trois `onBlur` sont pris tels qu'écrits dans la source et exécutés.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { sollMaterialAusText } from "../eingabe.js";
import { feldGeaendert } from "../feldWert.js";   // m1/ba-04 : la garde lit la valeur au focus (repli : defaultValue — le fait gardé ici ne change pas)

const ECRAN = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");

function onBlurVon(feld) {
  const m = ECRAN.match(new RegExp("onBlur=\\{(\\(e\\) => [^\\n]*?\\{ " + feld + ": [\\s\\S]*?)\\} /></label>"));
  expect(m, `onBlur de ${feld} introuvable`).toBeTruthy();
  return (sollSetzen) => new Function("sollSetzen", "sollMaterialAusText", "feldGeaendert", `return (${m[1]});`)(sollSetzen, sollMaterialAusText, feldGeaendert);
}

describe("PR-gf-c-06 · un champ SOLL libre non touché n'écrit rien", () => {
  for (const [feld, alt, neu] of [["sollPersonal", "2 Personen", "3 Personen"], ["anforderungen", "alt", "neu"], ["sollMaterial", "ATWS: 1", "ATWS: 2"]]) {
    it(`${feld} : Tab à travers le champ (valeur = valeur semée) → aucune écriture`, () => {
      const rufe = []; onBlurVon(feld)((p) => rufe.push(p))({ target: { value: alt, defaultValue: alt } });
      expect(rufe).toEqual([]);
    });
    it(`${feld} : témoin — une vraie saisie est écrite`, () => {
      const rufe = []; onBlurVon(feld)((p) => rufe.push(p))({ target: { value: neu, defaultValue: alt } });
      expect(rufe).toHaveLength(1);
      expect(Object.keys(rufe[0])).toEqual([feld]);
    });
  }
  it("témoin : vider un champ rempli est une saisie (écrite)", () => {
    const rufe = []; onBlurVon("anforderungen")((p) => rufe.push(p))({ target: { value: "", defaultValue: "alt" } });
    expect(rufe).toEqual([{ anforderungen: "" }]);
  });
});
