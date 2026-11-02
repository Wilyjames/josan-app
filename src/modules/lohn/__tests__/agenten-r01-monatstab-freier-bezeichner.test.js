// ============================================================
//  R01 · LE NOM QUI N'EXISTAIT PAS — `data` DANS MonatTab.
//
//  CE QUI L'A FAIT NAÎTRE. La Porte du 03.09 a pu relancer eslint pour la
//  première fois depuis longtemps (P1 tombait en 0 s sur « Die Befehlszeile
//  ist zu lang. », voir moteur|porte-p1-eslint-befehlszeile-zu-lang). Le
//  premier passage complet a rendu trois erreurs, toutes sur la MÊME ligne,
//  toutes du même genre : `'data' is not defined  no-undef`.
//
//      LohnBereich.jsx l.493, posée la nuit même (commit 433e64eb, 01:59) :
//      schreibRechte={(data && data.stammdaten && data.stammdaten.schreibrechte) || null}
//
//  CE QUE ÇA COÛTAIT. `data` est un prop de `LohnBereich` (l.1184). La ligne,
//  elle, vit dans `MonatTab` (l.156) — un AUTRE composant, qui reçoit la même
//  donnée sous le nom `sd` (l.1185 : `const sd = data.stammdaten`, passé par
//  `gemein` l.1267). Dans `MonatTab`, `data` n'est lié à rien.
//
//  Et un identifiant LIBRE ne vaut pas `undefined` en JavaScript : il JETTE
//  un ReferenceError. Le `data &&` de gauche, qui a tout l'air d'un garde-fou,
//  n'en est pas un — il faut que le nom EXISTE pour qu'on ait le droit de le
//  tester. `typeof data` aurait été muet ; `data` tout court tue. L'onglet
//  « Monat » du Lohn — l'écran de la paie — tombait donc au rendu, entier,
//  dès qu'il atteignait son bloc P8.
//
//  LA LEÇON, et c'est elle qui vaut le banc : ce n'était pas une règle fausse
//  ni un calcul faux. C'était un nom emprunté à la portée du voisin, et le
//  seul organe capable de le voir sans ouvrir l'écran — eslint — était muet
//  depuis que P1 échouait sur la longueur de sa ligne de commande. Deux
//  pannes, dont une qui cachait l'autre.
//
//  RÈGLE MÉTIER : NON. Aucun droit n'est décidé ici : on rebranche la lecture
//  sur le nom qui porte déjà la donnée. Qui a le droit d'écrire reste ce que
//  `schreibrechte` dit, et c'est la base qui le dit.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const QUELLE = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
const zeilen = QUELLE.split("\n");

// Le corps de MonatTab : de sa signature à la fonction suivante du fichier.
const debut = zeilen.findIndex((l) => l.startsWith("function MonatTab("));
const rest = zeilen.slice(debut + 1).findIndex((l) => /^(function|export default function) /.test(l));
const MONATTAB = zeilen.slice(debut, debut + 1 + (rest === -1 ? zeilen.length : rest)).join("\n");

describe("R01 · garde-fou du banc — on mesure bien MonatTab", () => {
  it("MonatTab existe, et reçoit `sd` (jamais `data`) dans sa signature", () => {
    expect(debut).toBeGreaterThan(-1);
    expect(zeilen[debut]).toContain("sd,");
    expect(zeilen[debut]).not.toMatch(/\bdata\b/);
  });

  it("et c'est bien LohnBereich, l'autre composant, qui tient `data` et en tire `sd`", () => {
    expect(QUELLE).toMatch(/export default function LohnBereich\(\{ data,/);
    expect(QUELLE).toContain("const sd = data.stammdaten;");
    expect(QUELLE).toMatch(/const gemein = \{ einsaetze, sd,/);
  });
});

describe("R01 · MonatTab n'emprunte aucun nom à la portée du voisin", () => {
  it("① le bloc P8 lit ses droits d'écriture sur `sd`, le nom qui existe ici", () => {
    expect(MONATTAB).toContain("schreibRechte={(sd && sd.schreibrechte) || null}");
  });

  it("② et `data` n'y apparaît jamais en identifiant LIBRE", () => {
    // On retire les commentaires par BLOCS, pas par préfixe de ligne :
    // l'en-tête du bloc P8 est un `{/* … */}` de plusieurs lignes qui RACONTE
    // la panne, et ses lignes de suite ne commencent par aucun marqueur. Une
    // prose qui nomme le défaut ne doit pas passer pour le défaut.
    const code = MONATTAB
      .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")  // {/* … */} de JSX
      .replace(/\/\*[\s\S]*?\*\//g, "")            // /* … */ ordinaires
      .replace(/^\s*\/\/.*$/gm, "");               // // … en ligne
    // `data` PRÉCÉDÉ D'UN POINT est une propriété, et c'est légitime : le
    // corps lit `antraegeQ.data`, `vwQ.data`, `vorQ.data`… Ce qui tue, c'est
    // le `data` NU — celui qu'aucune portée ne lie. On ne mesure que lui.
    //
    // 05.09.2026, vague PREMIUM (territoire lohn) — ET `data-lbl` N'EST PAS
    // UN IDENTIFIANT. La règle de ce banc n'a pas bougé d'un pouce : un nom
    // LIBRE `data` fait tomber le rendu de tout l'écran de la paie (c'est la
    // panne du 03.09, ligne P8). Ce que la sonde attrapait en plus, depuis
    // que le tableau du mois devient des cartes nommées sous 620 px
    // (`<td data-lbl={tt("Brutto €")}>`, langue de design §9.2), c'est un
    // ATTRIBUT JSX dont le nom commence par les mêmes quatre lettres. Un
    // attribut à trait d'union ne peut pas être un identifiant JavaScript :
    // on exclut donc `data-`, et rien d'autre. Le `data` nu reste interdit.
    expect(code).not.toMatch(/(?<![.\w$])data\b(?!-)/);
  });

  it("③ MonatAbschluss reçoit bien quelque chose de défini, jamais un nom libre", () => {
    // Le vrai coût du défaut : `(x && ...)` sur un identifiant NON LIÉ jette
    // au lieu de valoir null. On mesure la forme fautive sur un cas jouable.
    const surLie = (sd) => (sd && sd.schreibrechte) || null;
    expect(surLie(undefined)).toBeNull();
    expect(surLie({ schreibrechte: { lohn: true } })).toEqual({ lohn: true });
    // Le nom libre, lui, ne rend pas null : il jette. C'est ce qui tombait.
    // On le construit par `new Function` — écrit en clair, ce serait un
    // `no-undef`, et eslint aurait raison : c'est exactement le défaut.
    const surLibre = new Function("return (nichtGebunden && nichtGebunden.x) || null;");
    expect(surLibre).toThrow(ReferenceError);
  });
});
