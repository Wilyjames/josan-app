// ============================================================
//  BUGS-947 / L10 · JOSAN-V2-R02 — « ENTFERNEN » SUPPRIMAIT UN AUTRE
//  CONTACT QUE CELUI DE LA LIGNE.
//
//  Le fait : `kontakteSortiert` range par `KONTAKT_ARTEN` et JETTE les cases
//  vides. La position d'une ligne a l'ecran n'est donc pas sa position dans
//  `z.kontakte`. `SchichtDetail` passait pourtant l'indice de la boucle a
//  `kontaktEntfernen(zed, i)`, qui filtre la liste BRUTE par cet indice.
//  Un clic sur « Entfernen » de la premiere ligne effacait le contact qui se
//  trouvait en premiere position du stockage — un autre.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  kontaktePaare, kontakteSortiert, kontaktEntfernen,
} from "../../../modules/einsatzsteuerung/zusatz.js";

// La liste BRUTE telle qu'une Dispo-Mappe la pose : un contact d'Einweisung
// d'abord (3e sorte), une case vide ensuite, l'Ansprechpartner en dernier.
const ZED = Object.freeze({
  kontakte: [
    { art: "einweisung_flapo", name: "Flapo-Kontakt", tel: "030 000001" },
    { art: "ansprechpartner" },
    { art: "ansprechpartner", name: "Anna Beispiel", tel: "030 000002" },
  ],
});

describe("JOSAN-V2-R02 · l'indice brut survit au tri des contacts", () => {
  it("le tri reordonne et jette : la position a l'ecran n'est pas celle du stockage", () => {
    const gezeigt = kontakteSortiert(ZED.kontakte);
    expect(gezeigt.map((k) => k.name)).toEqual(["Anna Beispiel", "Flapo-Kontakt"]);
    // La case vide a disparu : deux lignes pour trois entrees brutes.
    expect(gezeigt).toHaveLength(2);
    expect(ZED.kontakte).toHaveLength(3);
  });

  it("chaque paire porte `ri`, son indice dans la liste brute", () => {
    const paare = kontaktePaare(ZED.kontakte);
    expect(paare.map((p) => [p.k.name, p.ri])).toEqual([
      ["Anna Beispiel", 2],
      ["Flapo-Kontakt", 0],
    ]);
    // `kontakteSortiert` rend EXACTEMENT les memes contacts, sans l'indice :
    // les autres lecteurs (badges, compteurs) ne voient aucun champ neuf.
    expect(kontakteSortiert(ZED.kontakte)).toEqual(paare.map((p) => p.k));
    for (const p of paare) expect(Object.keys(p.k)).not.toContain("ri");
  });

  it("entfernen sur la premiere ligne efface la premiere ligne, pas le premier stockage", () => {
    const paare = kontaktePaare(ZED.kontakte);
    const erste = paare[0];
    const nach = kontaktEntfernen(ZED, erste.ri);
    const namen = kontakteSortiert(nach.kontakte).map((k) => k.name);
    expect(namen).not.toContain("Anna Beispiel");
    expect(namen).toEqual(["Flapo-Kontakt"]);
  });

  it("l'ancien chemin — l'indice du tri rendu au contrat — effacait l'autre contact", () => {
    // Ce que faisait `onClick={() => aendern(() => kontaktEntfernen(zed, i))}`.
    const alterIndex = 0; // la premiere ligne a l'ecran : « Anna Beispiel »
    const nach = kontaktEntfernen(ZED, alterIndex);
    const namen = kontakteSortiert(nach.kontakte).map((k) => k.name);
    // Anna est toujours la, et c'est le contact Flapo qui a disparu.
    expect(namen).toContain("Anna Beispiel");
    expect(namen).not.toContain("Flapo-Kontakt");
  });

  it("chaque ligne de l'ecran se supprime elle-meme, et aucune autre", () => {
    for (const { k, ri } of kontaktePaare(ZED.kontakte)) {
      const nach = kontaktEntfernen(ZED, ri);
      const namen = kontakteSortiert(nach.kontakte).map((x) => x.name);
      expect(namen).not.toContain(k.name);
      expect(namen).toHaveLength(1);
    }
  });
});
