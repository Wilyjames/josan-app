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
/** L'écriture d'avant, telle qu'elle vivait dans les cinq fichiers. */
const vorher = (x) => Math.round((+x || 0) * 100) / 100;
const KOPIEN = [
  "src/modules/statistik/logic.js",
  "src/modules/kraftstoff/logic.js",
  "src/modules/lohn/logic.js",
  "src/modules/dokumentation/buecher/_gemeinsam.js",
];

describe("n°482 · deux décimales, une seule écriture", () => {
  it("① les cinq noms rendent EXACTEMENT ce que rendait l'écriture copiée", () => {
    const bords = [0, 1, -1, 0.005, -0.005, 0.004999, 1.005, 2.675, 1.0049999999,
      12.345, -12.345, 1e-9, 1e9 + 0.456, 99999.999, "12,5", "12.345", "", " ", null,
      undefined, NaN, Infinity, -Infinity, true, false, [], {}, "abc"];
    for (const x of bords) {
      const soll = vorher(x);
      for (const [nom, fn] of [["format.rund2", rund2], ["lohn.geldLinie", geldLinie],
        ["statistik.rund2", rundStatistik], ["kraftstoff.rund2", rundKraftstoff],
        ["lohn.rund2", rundLohn], ["buecher.rund2", rundBuecher]]) {
        const ist = fn(x);
        // `Object.is` : un `NaN` reste un `NaN`, et `-0` ne passe pas pour `0`.
        expect(Object.is(ist, soll), `${nom}(${JSON.stringify(x)}) = ${ist}, attendu ${soll}`).toBe(true);
      }
    }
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
