// ============================================================
//  V10 · RONDE DU 03.09.2026 (soir) — CORRECTEUR « reste ».
//
//  LE FAIT MESURE (garde G7 de scripts/v10/gardes/vollstaendigkeit.mjs,
//  rapport docs/AUTOPILOT/V10/VOLLSTAENDIGKEIT.md compile a 21 h 24) :
//  « G7 · fins ouvertes (RESERVE) : 25/30 revendiques », cinq orphelins
//  l.266 l.267 l.268 l.270 l.271. TROIS de ces cinq lignes NOMMENT R11
//  dans leur propre texte (materiel et Lager, mon territoire) :
//    l.268 — « R11, TEST 60 clause ⑤ (Einzel-QR) reste NON JOUEE »
//    l.270 — « R11, rubrique A10 ... le porteur supprime et ses positions »
//    l.271 — « R11, deuxieme passage SEC : le RUECKGABE-RADAR ... »
//  Elles etaient absentes de ZUTEILUNG.reserven : personne ne les gardait,
//  alors meme que le fait de la l.271 est CLOS au registre (K-1347).
//  Les deux autres (l.266, l.267) nomment R08 : elles ne sont pas a moi.
//
//  CE BANC N'EST PAS UNE RELECTURE DE CODE : il REJOUE la regle du garde
//  sur les FICHIERS REELS (meme source, meme expression reguliere de
//  statut que vollstaendigkeit.mjs) et exige que toute ligne RESERVE qui
//  nomme R11 soit revendiquee par R11 dans la table de repartition.
//  Il rougirait si quelqu'un retirait la revendication, ou si une
//  nouvelle RESERVE nommant R11 arrivait sans gardien.
// ============================================================

import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const QUEUE = readFileSync(
  new URL("../../../docs/TEST-ULTIME/RETEST-QUEUE.md", import.meta.url),
  "utf8",
).split("\n");

const ZUTEILUNG = JSON.parse(
  readFileSync(
    new URL("../../../docs/AUTOPILOT/V10/ZUTEILUNG.json", import.meta.url),
    "utf8",
  ),
);

// La MEME regle de statut que le garde (leçon du 28.08 : `RESERVE(compte)`
// echappait au filtre nu). Recopiee verbatim, jamais approximee.
const estReserve = (l) =>
  /\| `RESERVE` \|/.test(l) || /\| `RESERVE\([a-z0-9]+\)`/.test(l);

const lignesReserve = QUEUE.map((texte, i) => ({ clef: `l.${i + 1}`, texte }))
  .filter((x) => estReserve(x.texte));

// LE REVIER EST NOMME DANS LE TITRE, PAS N'IMPORTE OU DANS LA CELLULE.
// Mesure du 03.09 (soir) : un simple /R11/ sur la ligne entiere accuse a
// tort la l.266 et la l.267, qui sont des lignes R08 mais citent le
// fichier temoin `R11-PREALABLE.json` dans leur corps. La marque qui fait
// foi est l'en-tete de la ligne neuve : « NEUVE — R<nn>, ... ».
const revierDuTitre = (texte) => {
  const m = texte.match(/NEUVE\s*[—–-]\s*(R0?\d{1,2})/);
  return m ? m[1] : null; // verbatim : « R08 » s'ecrit R08, « R11 » R11.
};
const titreR11 = (texte) => /^R0?11$/.test(revierDuTitre(texte) ?? "");

describe("G7 · les fins ouvertes qui nomment R11 ont un gardien", () => {
  it("le garde voit toujours des lignes RESERVE (la source n'a pas fondu)", () => {
    expect(lignesReserve.length).toBeGreaterThanOrEqual(30);
  });

  it("les trois lignes de la ronde du 03.09 portent R11 dans leur titre", () => {
    const clefs = lignesReserve
      .filter((x) => titreR11(x.texte))
      .map((x) => x.clef);
    expect(clefs).toEqual(expect.arrayContaining(["l.268", "l.270", "l.271"]));
  });

  it("chaque ligne RESERVE titree R11 est revendiquee par R11 dans ZUTEILUNG", () => {
    const sansGardien = lignesReserve
      .filter((x) => titreR11(x.texte))
      .filter((x) => ZUTEILUNG.reserven[x.clef] !== "R11")
      .map((x) => `${x.clef} -> ${ZUTEILUNG.reserven[x.clef] ?? "ORPHELINE"}`);
    expect(sansGardien).toEqual([]);
  });

  it("la reparation n'a revendique QUE R11 : l.266 et l.267 restent au voisin R08", () => {
    // Les revendiquer serait voler le territoire du correcteur du
    // Wochenplan : leur titre dit R08, leur corps ne cite R11 qu'en temoin.
    expect(revierDuTitre(QUEUE[265])).toBe("R08");
    expect(revierDuTitre(QUEUE[266])).toBe("R08");
    expect(ZUTEILUNG.reserven["l.266"]).not.toBe("R11");
    expect(ZUTEILUNG.reserven["l.267"]).not.toBe("R11");
    expect(ZUTEILUNG.reserven["l.268"]).toBe("R11");
  });
});
