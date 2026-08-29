// ============================================================
//  V10 · L'ŒIL — l'axe des THEMES doit dire vrai (K-0084, 29.08).
//
//  Mesure du 29.08 : les six cellules de la matrice ne rendaient que
//  QUATRE images. anmeldung.tablette.dunkel et anmeldung.tablette.hell
//  portaient la MEME empreinte (9746d45cbc4c53c2), octet pour octet, sur
//  le sol local ET en production. Cause lue dans le code : l'Œil armait
//  le theme par `prefers-color-scheme`, alors que l'app le pose par
//  l'ATTRIBUT `data-theme` (App.jsx, applyUi). Les deux ne se rencontrent
//  jamais : l'axe etait inerte, et chaque cellule « dunkel » etait le
//  double de sa jumelle « hell » — deux konstats pour une seule capture.
//
//  Ce banc tient les deux moities de la reparation :
//   ① l'Œil arme le theme dans la langue de l'app (data-theme), pas
//     seulement dans celle du systeme ;
//   ② le rapport NOMME le doublon quand deux cellules rendent la meme
//     empreinte — informatif, il ne rougit pas la Porte tout seul.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OEIL = readFileSync(join(RACINE, "scripts", "v10", "oeil", "oeil.mjs"), "utf8");
const APP = readFileSync(join(RACINE, "src", "legacy", "App.jsx"), "utf8");

describe("v10 · l'Œil et l'axe des themes (K-0084)", () => {
  it("① l'app pose le theme par data-theme — la reference du banc", () => {
    // Si l'app change un jour de mecanique, ce banc doit tomber ici,
    // et non laisser l'Œil armer un attribut que personne ne lit.
    expect(APP).toMatch(/dataset\.theme\s*=/);
  });

  it("② l'Œil arme le theme dans la langue de l'app, pas seulement celle du systeme", () => {
    expect(OEIL).toMatch(/prefers-color-scheme/);          // le systeme, toujours
    expect(OEIL).toMatch(/dataset\.theme\s*=/);            // ET l'attribut de l'app
    // L'armement doit precéder le premier rendu : pose apres le goto, la
    // capture photographierait le theme d'avant.
    expect(OEIL).toMatch(/evaluateOnNewDocument/);
  });

  it("③ le rapport nomme le doublon quand deux cellules rendent la meme empreinte", () => {
    expect(OEIL).toMatch(/double_de/);
  });

  it("④ le doublon est informatif : il ne rougit pas la Porte a lui seul", () => {
    // Le verdict ROUGE se decide sur les lois et l'ecart de pixels. Un
    // doublon est un TROU DE COUVERTURE a juger, pas une regression.
    const ligneRouge = OEIL.split("\n").find((l) => l.includes("const rouge ="));
    expect(ligneRouge).toBeTruthy();
    expect(ligneRouge).not.toMatch(/double/);
  });
});
