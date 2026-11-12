// ============================================================
//  n°482 — CINQ COPIES DU MÊME ARRONDI, DANS UNE MAISON QUI ÉCRIT
//  « UN FAIT, UN ARRONDI, UNE FONCTION ».
//
//  Trouvé le 11.10.2026 en contrôlant l'héritage du lot K8, et relevé au
//  compte rendu avant d'être corrigé ici le 12.10.
//
//  CE QUI SE PASSAIT. `Math.round((+x || 0) * 100) / 100` était écrit À
//  L'IDENTIQUE dans quatre modules — statistik, kraftstoff, lohn,
//  dokumentation/_gemeinsam — sous le nom `rund2`, et une CINQUIÈME fois sous
//  le nom `geldLinie` dans `lib/lohn.js`. Or c'est ce même fichier qui écrit
//  la règle, en nommant l'invariant : « SINGLE_SOURCE (un fait, un arrondi,
//  une fonction) », et qui dit de `geldLinie` qu'elle est « l'unique arrondi
//  d'argent de l'application ». Elle ne l'était pas.
//
//  CE QUE CINQ COPIES COÛTENT : rien, tant que personne n'y touche. Le jour
//  où l'une passe à l'arrondi bancaire, ou gagne un garde sur `NaN`, la
//  maison compte deux fois différemment le même euro — et rien ne le dit,
//  puisque les quatre autres continuent de passer leurs bancs.
//
//  LE CORRECTIF ne renomme rien et ne déplace aucun sens : l'ARITHMÉTIQUE
//  vit une fois dans `lib/format.js`, et les NOMS MÉTIER restent où ils sont.
//  `geldLinie` reste le seul chemin d'une ligne d'argent, les `rund2` des
//  modules restent lisibles par leurs appelants (soixante-dix-sept en tout).
//
//  AUCUN CHIFFRE NE CHANGE, et ce banc le mesure sur les bords plutôt que de
//  le supposer : le demi-centime, le négatif, le texte, `null`, l'infini et
//  les grands nombres donnent le même résultat qu'avant, pour les cinq noms.
//
//  ------------------------------------------------------------------------
//  22.10.2026 · LA CLAUSE ① CHANGE D'ORACLE, ET VOICI POURQUOI.
//
//  Ce gel — « exactement ce que rendait l'écriture copiée » — a été posé pour
//  prouver qu'un REMANIEMENT ne changeait rien. Il n'a jamais tranché la règle
//  du demi : il l'a photographiée. Or la photo contredisait la règle ÉCRITE
//  juste au-dessus de `rund2` (« à l'arrondi du demi vers le haut »), et cette
//  contradiction coûtait un centime à des salariés.
//
//  MESURÉ par O4 (ORDRE PAIE n°4) : 14,03 €/h × 330 min = 77,165 € ; la règle
//  écrite donne 77,17 €, la paie rendait 77,16 €, parce que le binaire place
//  77.16499999999999 et que `Math.round` descend. 10 887 couples taux × minutes
//  sur 1 440 720 (0,756 %) étaient dans ce cas, tous d'un centime, tous au
//  détriment du salarié.
//
//  TRANCHÉ PAR LE PROPRIÉTAIRE (sa règle du 21 h 12 : « la paie est exacte au centime ;
//  toute différence, même d'un centime, est un écart, jamais arrondie dans
//  l'autre sens » ; décision portée au §0 bis le 22.10 à 21 h 57) : `rund2`
//  applique sa règle écrite, le bruit binaire nettoyé avant l'arrondi.
//
//  CE N'EST PAS AFFAIBLIR UNE ASSERTION : la clause garde sa force entière —
//  les six noms doivent rendre LA MÊME CHOSE, et cette chose est désormais la
//  règle écrite. Mieux : la clause nomme maintenant la LISTE EXACTE des bords
//  où le résultat change, et exige qu'elle ne contienne rien d'autre. Un seul
//  bord change sur vingt-huit.
//
//  ⚠ La décision annonçait DEUX bords (1,005 et 2,675). La mesure en donne UN :
//  `2.675` rendait DÉJÀ 2,68 avant (son double tombe au-dessus du demi). Seul
//  `1.005` change. Corrigé ici d'après la mesure, pas d'après l'annonce.
//  ------------------------------------------------------------------------
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { rund2 } from "../lib/format.js";
import { geldLinie } from "../lib/lohn.js";
import { rund2 as rundStatistik } from "../modules/statistik/logic.js";
import { rund2 as rundKraftstoff } from "../modules/kraftstoff/logic.js";
import { rund2 as rundLohn } from "../modules/lohn/logic.js";
import { rund2 as rundBuecher } from "../modules/dokumentation/buecher/_gemeinsam.js";

const RACINE = join(import.meta.dirname, "..", "..");
const lis = (p) => readFileSync(join(RACINE, p), "utf8");
/** L'écriture d'avant, telle qu'elle vivait dans les cinq fichiers. Gardée :
 *  c'est elle qui permet de NOMMER ce qui change, au lieu de l'effacer. */
const vorher = (x) => Math.round((+x || 0) * 100) / 100;
/** LA RÈGLE ÉCRITE au-dessus de `rund2` : deux décimales, le demi vers le
 *  haut — le bruit binaire nettoyé avant d'arrondir, sans quoi un demi exact
 *  en décimal descend. C'est l'oracle depuis la décision du 22.10 21 h 57. */
const regelEcrite = (x) => Math.round(Number((((+x || 0) * 100)).toPrecision(15))) / 100;
/** Les bords où la règle écrite et la photo d'avant DIVERGENT. La clause ①
 *  exige que cette liste soit exactement celle-ci : le changement est voulu,
 *  et il est le seul. */
const ECARTS_VOULUS = [1.005];
const KOPIEN = [
  "src/modules/statistik/logic.js",
  "src/modules/kraftstoff/logic.js",
  "src/modules/lohn/logic.js",
  "src/modules/dokumentation/buecher/_gemeinsam.js",
];

describe("n°482 · deux décimales, une seule écriture", () => {
  const BORDS = [0, 1, -1, 0.005, -0.005, 0.004999, 1.005, 2.675, 1.0049999999,
    12.345, -12.345, 1e-9, 1e9 + 0.456, 99999.999, "12,5", "12.345", "", " ", null,
    undefined, NaN, Infinity, -Infinity, true, false, [], {}, "abc"];

  it("① les six noms rendent EXACTEMENT la RÈGLE ÉCRITE, sur les mêmes bords", () => {
    for (const x of BORDS) {
      const soll = regelEcrite(x);
      for (const [nom, fn] of [["format.rund2", rund2], ["lohn.geldLinie", geldLinie],
        ["statistik.rund2", rundStatistik], ["kraftstoff.rund2", rundKraftstoff],
        ["lohn.rund2", rundLohn], ["buecher.rund2", rundBuecher]]) {
        const ist = fn(x);
        // `Object.is` : un `NaN` reste un `NaN`, et `-0` ne passe pas pour `0`.
        expect(Object.is(ist, soll), `${nom}(${JSON.stringify(x)}) = ${ist}, attendu ${soll}`).toBe(true);
      }
    }
  });

  it("①bis ce qui change par rapport à la photo d'avant : UN bord, et pas un de plus", () => {
    // La clause ① a change d'oracle (voir l'en-tete). Elle ne se contente pas
    // de le dire : elle NOMME ce que cela deplace. Un jour ou quelqu'un
    // retouchera `rund2`, c'est ici que la liste grossira — et il faudra une
    // decision pour chaque ligne ajoutee, comme il en a fallu une pour celle-ci.
    const changes = BORDS.filter((x) => !Object.is(regelEcrite(x), vorher(x)));
    expect(changes, "la liste exacte des bords qui changent").toEqual(ECARTS_VOULUS);
    // et le changement va dans le sens de la regle ecrite : le demi MONTE.
    expect(vorher(1.005), "la photo d'avant descendait").toBe(1);
    expect(regelEcrite(1.005), "la regle ecrite monte").toBe(1.01);
    expect(rund2(1.005), "et c'est bien ce que la maison rend maintenant").toBe(1.01);
    // 2,675 ne change PAS : son double tombe deja au-dessus du demi. La
    // decision en annonçait deux ; la mesure en donne un.
    expect(vorher(2.675)).toBe(2.68);
    expect(rund2(2.675)).toBe(2.68);
  });

  it("② et c'est le MÊME objet : un seul calcul, pas cinq fonctions d'accord entre elles", () => {
    expect(rundStatistik).toBe(rund2);
    expect(rundKraftstoff).toBe(rund2);
    expect(rundLohn).toBe(rund2);
    expect(rundBuecher).toBe(rund2);
    // `geldLinie` garde son NOM et son sens métier : elle délègue, elle ne
    // se confond pas avec l'arithmétique.
    expect(geldLinie).not.toBe(rund2);
    expect(geldLinie(1.005)).toBe(rund2(1.005));
  });

  it("③ l'arithmétique n'est plus écrite que dans un seul fichier de `src`", () => {
    const motif = /Math\.round\(\(\+\s*\w+\s*\|\|\s*0\)\s*\*\s*100\)\s*\/\s*100/;
    expect(lis("src/lib/format.js"), "elle vit ici").toMatch(motif);
    for (const f of [...KOPIEN, "src/lib/lohn.js"])
      expect(lis(f), `${f} la réécrit`).not.toMatch(motif);
  });

  it("④ les quatre modules gardent leur `rund2` exporté — leurs appelants ne bougent pas", () => {
    for (const f of KOPIEN) {
      const src = lis(f);
      expect(src, `${f} n'exporte plus rund2`).toMatch(/export \{ rund2 \};/);
      expect(src, `${f} ne lie pas le nom`).toMatch(/import \{ rund2 \} from "(\.\.\/)+lib\/format\.js";/);
    }
    // `geldLinie` reste le chemin unique d'une ligne d'argent, et le dit.
    const lohn = lis("src/lib/lohn.js");
    expect(lohn).toContain("export const geldLinie=(eur)=>rund2(eur);");
    expect(lohn).toContain("l'unique arrondi\n *  d'argent de l'application");
  });
});
