// ============================================================
//  15.10.2026 · LOT D3 — UNE RÉFÉRENCE QUI CHANGE À CHAQUE APPEL N'EST PAS
//  UNE RÉFÉRENCE. La clef d'envoi du dossier documentaire, frappée PENDANT
//  LE RENDU.
//
//  CE QUI ÉTAIT MESURÉ, et c'est un banc de la maison qui le dit, pas moi :
//      npx eslint src/modules/verwaltung/components/VerwaltungBereich.jsx
//      → EXIT=1, deux erreurs `react-hooks/purity` à la ligne 1037
//        « Cannot call impure function during render » — `Math.random` puis
//        `Date.now`, dans le corps du composant `MaDokumente`.
//
//  CE QUE J'AI MESURÉ AVANT DE CORRIGER, PARCE QUE LA FORME N'EST PAS LA
//  CAUSE. La même construction — `ref.current = ref.current || ("r-" +
//  Math.random()… + Date.now()…)` — existe une VINGTAINE de fois dans la
//  maison (fuhrpark 1019/1572/1940, verwaltung 2061/2067/2340, koordination,
//  audit, statistik…) et `react-hooks/purity` n'en signale QUE CINQ, dans
//  quatre fichiers. Mesure décisive : la ligne 1037 neutralisée, le fichier
//  entier passe à EXIT=0 — ses TROIS sœurs identiques (2061, 2067, 2340) ne
//  sont pas signalées. La règle ne voit donc pas la forme : elle voit
//  certains composants et pas d'autres. Qui « corrigerait la forme » partout
//  réécrirait vingt sites pour un rouge qui n'en accuse qu'un ; qui la
//  cacherait derrière une fonction de module ferait taire l'instrument sans
//  rien changer au moment où le code tourne. Ni l'un ni l'autre.
//
//  CE QUI EST FAIT, et c'est la forme que la maison a déjà : l'appel impur
//  descend dans l'INITIALISEUR PARESSEUX d'un `useState` — tiré UNE FOIS au
//  montage, jamais rejoué par un rendu. `BaremEditor.jsx:55` et
//  `StellungnahmeBereich.jsx:63` font exactement cela, et la règle les
//  laisse passer. Mesuré des deux côtés : la même expression INLINE dans un
//  `useState(() => …)` rend déjà EXIT=0 — le vert ne vient donc PAS du
//  déplacement du corps dans `logic.js`. Ce déplacement a une autre raison,
//  et une seule : SANS LUI, CE BANC NE PEUT PAS JOUER LA MÉCANIQUE. Une
//  expression recopiée dans un banc ne prouve rien sur l'écran.
//
//  CE QUE LA CLEF DOIT TENIR, et ce sont les deux témoins contraires exigés :
//      deux rendus de suite rendent la MÊME référence (③) ;
//      deux envois distincts en rendent DEUX DIFFÉRENTES (④).
//  Et le compteur n'est pas un ornement : sans lui, le deuxième document de
//  la session repartirait avec la clef du premier, et la porte le prendrait
//  pour un doublon — le défaut inverse, et pire, car silencieux (⑤).
//
//  CE QUE CE BANC NE REJOUE PAS : le contrat de la PORTE (une clef déjà vue
//  rend l'écriture déjà faite, deux clefs distinctes font deux écritures).
//  Il est tenu par `didem-06-dokument-deux-pieces-au-dossier.test.js`, qui
//  est à D-IDEM. Je ne double pas le banc d'un autre lot.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { rufSaat, envoiRuf } from "../../modules/verwaltung/logic.js";

const SRC = path.resolve(process.cwd(), "src");
const VB = fs.readFileSync(path.join(SRC, "modules/verwaltung/components/VerwaltungBereich.jsx"), "utf8");

/** LE CORPS DU COMPOSANT, borné par SES voisins déclarés — pas par une
 *  fenêtre de signes. Deux bancs de la maison se sont trompés ainsi. */
function corpsDuComposant(nom) {
  const i = VB.indexOf(`function ${nom}(`);
  expect(i, `le composant ${nom} existe`).toBeGreaterThan(-1);
  const j = VB.indexOf("\nfunction ", i + 1);
  return VB.slice(i, j < 0 ? VB.length : j);
}

describe("D3 · la clef d'envoi du dossier documentaire", () => {
  it("① aucun appel impur ne reste dans le corps de `MaDokumente`, hors "
    + "initialiseur paresseux de `useState`", () => {
    const corps = corpsDuComposant("MaDokumente");
    // Les lignes qui appellent une fonction impure, et celles qui le font
    // DANS un `useState(() => …)` ou `useState(fabrique)` — les secondes sont
    // la place que React donne à un calcul fait une fois au montage.
    const lignes = corps.split("\n");
    const impures = lignes.filter((l) => /Math\.random\(|Date\.now\(/.test(l));
    const horsMontage = impures.filter((l) => !/useState\(/.test(l));
    expect(horsMontage,
      "un appel impur dans le corps d'un composant se rejoue à chaque rendu : "
      + "une référence qui change à chaque appel n'est pas une référence")
      .toEqual([]);
  });

  it("② la semence est tirée UNE FOIS par montage, et deux montages ne "
    + "collisionnent pas", () => {
    const a = rufSaat(), b = rufSaat();
    expect(a).toMatch(/^r-[a-z0-9]+-[a-z0-9]+$/);
    expect(a, "deux montages, deux semences").not.toBe(b);
  });

  it("③ DEUX RENDUS DE SUITE RENDENT LA MÊME RÉFÉRENCE", () => {
    const s = rufSaat();
    expect(envoiRuf(s, 0)).toBe(envoiRuf(s, 0));
    expect(envoiRuf(s, 7)).toBe(envoiRuf(s, 7));
  });

  it("④ DEUX ENVOIS DISTINCTS RENDENT DEUX RÉFÉRENCES DIFFÉRENTES", () => {
    const s = rufSaat();
    expect(envoiRuf(s, 0)).not.toBe(envoiRuf(s, 1));
    const vues = new Set([0, 1, 2, 3, 4].map((n) => envoiRuf(s, n)));
    expect(vues.size, "cinq envois, cinq clefs").toBe(5);
    // Et une clef porte sa semence : deux écrans ouverts côte à côte ne se
    // volent pas leurs numéros d'envoi.
    expect(envoiRuf(s, 0)).not.toBe(envoiRuf(rufSaat(), 0));
  });

  it("⑤ l'écran AVANCE son numéro d'envoi après un succès — sinon le "
    + "deuxième document repartirait avec la clef du premier", () => {
    const corps = corpsDuComposant("MaDokumente");
    // Le geste qui réussit remet la clef à zéro ET avance le numéro. Les deux
    // sur le même acte : la remise à zéro seule ferait rejouer la MÊME clef.
    const i = corps.indexOf("dokRufRef.current = null");
    expect(i, "la clef retombe après un succès").toBeGreaterThan(-1);
    const acte = corps.slice(i, corps.indexOf("\n", i) + 1);
    expect(acte, "le numéro d'envoi avance sur le même acte").toMatch(/dokRufNr\.current \+= 1/);
    // Et la clef est bien fabriquée par la mécanique que ② ③ ④ jouent.
    expect(corps).toMatch(/envoiRuf\(dokSaat, dokRufNr\.current\)/);
    expect(corps).toMatch(/useState\(rufSaat\)/);
  });
});
