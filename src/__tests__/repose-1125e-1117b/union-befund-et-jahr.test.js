// ============================================================
//  REPOSE 1125e · LES DEUX MOITIÉS DE L'UNION SONT ÉPINGLÉES (demande M5 `qddo`)
//
//  La repose des 3 lots sur `asm/hf-1125e-cand3` a résolu six zones de conflit
//  PAR UNION : à chaque fois on garde CE QUI VENAIT DE 1125d **et** ce
//  qu'apporte le lot, jamais l'un à la place de l'autre.
//
//  Deux de ces moitiés ne sont tenues par AUCUN banc aujourd'hui : on peut les
//  retirer sans qu'une seule assertion de la ferme ne bouge (vérifié par
//  mutation sur `3cb98165b1` nu pour ① et sur `f91214d25c` pour ②). Un
//  prochain rebase, une prochaine résolution « au plus simple », et la moitié
//  silencieuse repart sans bruit.
//
//  CE BANC NE FAIT QUE LES ÉPINGLER. Il est ADDITIF : il ne touche à aucun
//  banc existant, n'affaiblit rien, et ne demande le jeton d'App.jsx à
//  personne — il LIT App.jsx, il ne l'écrit pas.
//
//  CE QU'IL NE PROUVE PAS : il lit les deux fichiers COMME DU TEXTE. Il ne
//  monte aucun composant et n'exécute ni `belegteTageAusFakten` ni
//  `urlaubAnspruchStandardFest`. Il tient l'argument à sa place, pas l'effet à
//  l'écran.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const lire = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const APP = lire("src/legacy/App.jsx");
const VB = lire("src/modules/verwaltung/components/VerwaltungBereich.jsx");

const lignesAvec = (txt, aiguille) => txt.split("\n").filter((l) => l.includes(aiguille));

describe("Repose 1125e · les deux moitiés de l'union tiennent", () => {
  //  ① LA MOITIÉ DE 1125d SUR LA LIGNE `belegtU` D'APP.JSX.
  //  La résolution a pris la ligne de 1125d, qui porte `befund` jusque dans
  //  `belegteTageAusFakten`. La moitié du lot (`kontoRoh.jahr`) est sur la
  //  ligne `const std=`, juste au-dessus, et elle, elle est déjà tenue.
  it("① App.jsx : `belegtU` passe toujours `befund` à `belegteTageAusFakten`", () => {
    const l = lignesAvec(APP, "const belegtU=belegteTageAusFakten(");
    expect(l.length, "une seule ligne `belegtU` dans App.jsx").toBe(1);
    //  La fin de l'objet d'arguments, d'un seul tenant : `einsaetze` PUIS
    //  `befund` PUIS l'accolade. On épingle la suite, pas la présence du mot
    //  `befund` quelque part sur la ligne — il y figure aussi plus haut.
    expect(l[0], "la fin des arguments de `belegteTageAusFakten`").toContain(
      "einsaetze:allEinsaetze(data),befund}",
    );
  });

  //  ② LA MOITIÉ DU LOT DANS `kontoOpts` DE VerwaltungBereich.
  //  P54 (d1) lit le droit À LA DATE DU COMPTE : l'année du compte est le 2e
  //  argument. Sans elle, `urlaubAnspruchStandardFest` reprend l'année
  //  d'aujourd'hui et le passage d'année affiche le mauvais droit.
  it("② VerwaltungBereich : `kontoOpts` passe l'année du compte en 2e argument", () => {
    const l = lignesAvec(VB, "const kontoOpts = (maId) =>");
    expect(l.length, "une seule ligne `kontoOpts` dans VerwaltungBereich.jsx").toBe(1);
    expect(l[0], "l'année du compte est le 2e argument de `urlaubAnspruchStandardFest`").toContain(
      "urlaubAnspruchStandardFest(m, ((vw.urlaubKonto || {})[maId] || {}).jahr)",
    );
    //  Et l'appel à un seul argument n'est pas revenu à côté.
    expect(l[0], "plus d'appel sans l'année sur cette ligne").not.toMatch(
      /urlaubAnspruchStandardFest\(\s*m\s*\)/,
    );
  });
});
