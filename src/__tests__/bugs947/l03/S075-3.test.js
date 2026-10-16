// BUGS-947 / L03 — S075-3 (nachweis.js)
//
// POSER UNE QUANTITE EFFACAIT LES METRES, ET POUVAIT DOUBLER LA LIGNE.
//
//  · `g[i] = { artikel, menge }` remplacait l ENTREE ENTIERE : les metres de
//    FA deja declares par la Sakra (350 m, clause 238 ⑤) partaient en silence
//    au premier re-reglage de la quantite. Les metres sont ce qui est FACTURE
//    sur une feste Absperrung : les perdre, c est facturer moins, sans trace.
//  · La recherche comparait le TEXTE BRUT, alors que
//    `gemeldetZeileNormalisieren` range les entrees sous l IDENTIFIANT du
//    catalogue. Poser « SH2 » ne retrouvait pas l entree rangee sous « sh2 »,
//    et une DEUXIEME ligne du meme article s ajoutait — deux quantites pour
//    un seul article.
import { describe, it, expect } from "vitest";
import { gemeldetSetzen, nachweisNormalisieren } from "../../../lib/nachweis.js";

const mitGemeldet = (liste) => ({ lnw: { gemeldet: liste } });
const gem = (z) => (z && z.lnw ? z.lnw.gemeldet : null);

describe("S075-3 — les metres de la Sakra survivent a un re-reglage de la quantite", () => {
  it("re-poser la quantite d une FA garde ses 350 metres", () => {
    const z = gemeldetSetzen(mitGemeldet([{ artikel: "fa", menge: 1, meter: 350 }]), "fa", 2);
    expect(gem(z)).toEqual([{ artikel: "fa", menge: 2, meter: 350 }]);
  });

  it("et une quantite vide RETIRE la declaration entiere, comme avant", () => {
    const z = gemeldetSetzen(mitGemeldet([{ artikel: "fa", menge: 1, meter: 350 }]), "fa", "");
    expect(z).toBeNull();
  });

  it("zero reste une DECLARATION, pas une absence", () => {
    const z = gemeldetSetzen(mitGemeldet([{ artikel: "fa", menge: 1, meter: 350 }]), "fa", 0);
    expect(gem(z)).toEqual([{ artikel: "fa", menge: 0, meter: 350 }]);
  });
});

describe("S075-3 — une graphie differente du meme article ne double pas la ligne", () => {
  it("« SH2 » retrouve l entree rangee sous « sh2 »", () => {
    const z = gemeldetSetzen(mitGemeldet([{ artikel: "sh2", menge: 4 }]), "SH2", 6);
    expect(gem(z)).toEqual([{ artikel: "sh2", menge: 6 }]);
  });

  it("un article du catalogue ecrit en capitales se range sous son identifiant", () => {
    const z = gemeldetSetzen({ lnw: {} }, "FA", 3);
    expect(gem(z)).toEqual([{ artikel: "fa", menge: 3 }]);
  });

  it("deux articles DIFFERENTS restent deux lignes", () => {
    let z = gemeldetSetzen({ lnw: {} }, "sh2", 4);
    z = gemeldetSetzen(z, "fa", 1);
    expect(gem(z)).toHaveLength(2);
    expect(gem(z).map((x) => x.artikel).sort()).toEqual(["fa", "sh2"]);
  });

  it("un article HORS catalogue se garde tel quel, et ne se double pas non plus", () => {
    let z = gemeldetSetzen({ lnw: {} }, "p-sonderposten", 2);
    expect(gem(z)).toEqual([{ artikel: "p-sonderposten", menge: 2 }]);
    z = gemeldetSetzen(z, "p-sonderposten", 5);
    expect(gem(z)).toEqual([{ artikel: "p-sonderposten", menge: 5 }]);
  });

  it("poser sans article refuse, comme avant", () => {
    expect(() => gemeldetSetzen({ lnw: {} }, "", 2)).toThrow();
  });

  it("le reste du Nachweis ne bouge pas", () => {
    // Temoin : la normalisation de la fiche reste celle de la maison.
    expect(nachweisNormalisieren(null)).toBeNull();
  });
});
