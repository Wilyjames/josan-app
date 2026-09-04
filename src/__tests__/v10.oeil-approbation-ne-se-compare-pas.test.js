// ============================================================
//  V10 · L'ŒIL — UNE APPROBATION NE SE JUGE PAS CONTRE LA REFERENCE
//  QU'ELLE REMPLACE (04.09.2026, correcteur d'instrument, K-1857).
//
//  LE FAIT, MESURE A LA COMMANDE ET NON DEDUIT : le lauf
//  `node scripts/v10/oeil/oeil.mjs --serveur --referenz` du 04.09
//  00:56:11Z a POSE ses trois references — OEIL-MANIFEST.json ecrit,
//  `approuve_le` 2026-09-04T00:56:11.654Z, empreintes
//  anmeldung.handy.hell 1b0c8ff1d77abbef, anmeldung.tablette.hell
//  88c92bc75e6e1efa, anmeldung.arbeitsplatz.hell f461ccc631556c4c — et il
//  a rendu ROUGE, exit 1, sur les TROIS, en imprimant sur chacune
//  « L1:ok L2:ok L3:ok L4:ok L5:ok L6:ok pixels:REFERENCE_POSEE ».
//  Six lois vertes, trois references posees, verdict rouge.
//
//  LA CAUSE : le verdict d'une cellule portait le terme
//  `gelOk && pixelsIdentiques === false`, et `pixelsIdentiques` se
//  calcule TOUJOURS contre le manifeste ancien. Approuver, c'est declarer
//  que l'image a change et que le changement est voulu : le seul lauf qui
//  remplace la reference etait donc le seul qui ne pouvait pas passer au
//  vert. `pixelWort` avait deja tire cette lecon de son cote (sous
//  `approuver` il rend « REFERENCE_POSEE » et jamais « ECART ») ; le
//  verdict, lui, comparait encore — deux moities de la meme regle, une
//  seule reparee.
//
//  CE QUE CE ROUGE COUTAIT : le geste de cloture que K-1857 prescrit
//  (approuver, puis prouver le vert) sortait exit 1. Un couloir qui lit
//  l'exit code de son approbation conclut a un echec, et la seule sortie
//  verte etait de ne pas approuver : le defaut se defendait lui-meme.
//
//  CE BANC JOUE LA REGLE, il ne lit pas un ternaire dans le texte source
//  (lecon K-1778) : `zelleRot` est pure et importee des deux cotes.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { zelleRot, pixelWort } from "../../scripts/v10/oeil/gel.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OEIL = readFileSync(join(RACINE, "scripts", "v10", "oeil", "oeil.mjs"), "utf8");

const SIX_VERTES = { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true };

describe("v10 · l'Œil — le verdict d'une cellule sous --referenz (K-1857)", () => {
  it("① le fait reproduit : six lois vertes + pixels differents de l'ancienne reference = ROUGE quand on MESURE", () => {
    // Hors approbation, l'ecart de pixels EST le rouge : c'est la loi de
    // l'instrument depuis toujours, et elle ne bouge pas ici.
    expect(zelleRot({ approuver: false, gelOk: true, pixelsIdentiques: false, verdicts: SIX_VERTES })).toBe(true);
    expect(pixelWort({ approuver: false, gelOk: true, pixelsIdentiques: false })).toBe("ECART");
  });

  it("② LA REPARATION : les MEMES entrees sous --referenz rendent VERT — on ne compare pas ce qu'on remplace", () => {
    expect(zelleRot({ approuver: true, gelOk: true, pixelsIdentiques: false, verdicts: SIX_VERTES })).toBe(false);
    expect(pixelWort({ approuver: true, gelOk: true, pixelsIdentiques: false })).toBe("REFERENCE_POSEE");
    // Et sur une cellule neuve (aucune reference : pixelsIdentiques null),
    // approuver reste vert aussi — il n'y avait rien a comparer.
    expect(zelleRot({ approuver: true, gelOk: true, pixelsIdentiques: null, verdicts: SIX_VERTES })).toBe(false);
  });

  it("③ CE QUI RESTE ROUGE SOUS --referenz ①: un gel manque — n426, approuver le poster serait definitif", () => {
    expect(zelleRot({ approuver: true, gelOk: false, pixelsIdentiques: null, verdicts: SIX_VERTES })).toBe(true);
    expect(zelleRot({ approuver: true, gelOk: false, pixelsIdentiques: true, verdicts: SIX_VERTES })).toBe(true);
    // Et l'Œil garde son refus explicite, celui qui laisse la reference
    // d'avant en place au lieu d'y graver le poster.
    expect(OEIL).toMatch(/APPROUVER\s*&&\s*!gelOk/);
  });

  it("④ CE QUI RESTE ROUGE SOUS --referenz ②: une loi cassee — une regression n'entre pas par la porte de l'approbation", () => {
    for (const loi of ["L1", "L2", "L3", "L4", "L5", "L6"]) {
      const verdicts = { ...SIX_VERTES, [loi]: false };
      expect(zelleRot({ approuver: true, gelOk: true, pixelsIdentiques: true, verdicts })).toBe(true);
      // et hors approbation aussi, evidemment.
      expect(zelleRot({ approuver: false, gelOk: true, pixelsIdentiques: true, verdicts })).toBe(true);
    }
  });

  it("⑤ hors approbation, un gel manque ne rougit toujours PAS sur les pixels : c'est un TROU (n426, K-1755)", () => {
    expect(zelleRot({ approuver: false, gelOk: false, pixelsIdentiques: false, verdicts: SIX_VERTES })).toBe(false);
    expect(pixelWort({ approuver: false, gelOk: false, pixelsIdentiques: false })).toBe("GEL_IMPOSSIBLE");
  });

  it("⑥ LE CABLAGE : l'Œil prend ce verdict-la, il n'en recopie pas un autre (K-1778)", () => {
    expect(OEIL).toMatch(/import \{ gelUrteil, pixelWort, zelleRot \} from "\.\/gel\.mjs";/);
    expect(OEIL).toMatch(/const rouge = zelleRot\(\{ approuver: APPROUVER, gelOk, pixelsIdentiques, verdicts \}\);/);
    // La regle ne doit plus vivre en double : l'ancienne chaine de « || »
    // recopiee dans l'Œil est ce que K-1778 interdit.
    expect(OEIL).not.toMatch(/!verdicts\.L1 \|\| !verdicts\.L2/);
  });
});
