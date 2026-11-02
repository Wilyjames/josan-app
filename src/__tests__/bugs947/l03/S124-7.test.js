// BUGS-947 / L03 — S124-7, route par le lot L10 : `gemeldetSetzen` range la
// Meldung PAR ARTICLE SEUL, donc un article planifie DEUX FOIS dans la meme
// journee ne peut etre declare qu une fois.
//
// LE DEFAUT EST REFUSE, et ce banc tient les trois mesures qui le refusent,
// pour qu une relecture future ne reprenne pas la decision pour un oubli.
//
//  ① LE FORMULAIRE N A QU UNE CASE PAR ARTICLE ET PAR JOUR. La colonne se
//    choisit sur `art.spalte[gabarit]` — l ARTICLE, jamais la ligne de plan.
//    Une SECONDE ligne du meme article le meme jour part deja dans la
//    remarque avec le motif « spalte_belegt ». Une Meldung par LIGNE n aurait
//    donc nulle part a s imprimer.
//  ② UNE LIGNE DE MATERIEL N A PAS D IDENTITE STABLE.
//    `materialZeileNormalisieren` ne pose aucun id ; `materialSetzen` et
//    `materialEntfernen` travaillent par INDEX, et `splice` decale les
//    suivants. Ranger `lnw.gemeldet` sous l index rattacherait en silence une
//    declaration a un AUTRE article des la premiere suppression — la faute
//    exacte de la famille que ce lot repare.
//  ③ LA PERTE QUE L10 DECRIT N EN EST PLUS UNE AU DOCUMENT. `gemeldetTabelle`
//    ADDITIONNE desormais les lignes du meme article (defaut S071-6, corrige
//    dans ce lot) : deux entrees d un article donnent leur somme, et c est
//    cette somme que la colonne et la remarque lisent. Une cle de ligne ne
//    changerait pas un chiffre du document imprime.
import { describe, it, expect } from "vitest";
import { gemeldetSetzen, materialSetzen, materialEntfernen, nachweisNormalisieren,
  materialZeileNormalisieren, vorschauSpalten } from "../../../lib/nachweis.js";
import { gemeldetTabelle, VORLAGE, MATERIAL_MODUS } from "../../../lib/lnwMaterial.js";

const TAG = "2026-09-08";
const zeile = (artikel, menge) => ({ artikel, menge, von: TAG, bis: TAG,
  modus: MATERIAL_MODUS.AUFENTHALT });

describe("S124-7 ① une case par article et par jour, pas une par ligne", () => {
  it("la seconde ligne du meme article part dans la remarque, motif nomme", () => {
    const n = nachweisNormalisieren({ material: [zeile("sh2", 4), zeile("sh2", 2)] });
    const { spalten, nurBemerkung } = vorschauSpalten({
      vorlage: VORLAGE.INFRAGO, material: n.material, tag: TAG, gemeldet: [],
    });
    const belegt = nurBemerkung.filter((x) => x.grund === "spalte_belegt");
    expect(belegt).toHaveLength(1);
    expect(belegt[0].artikel).toBe("sh2");
    // Et UNE seule colonne porte un chiffre pour cet article.
    expect(spalten.filter((s) => s.artikel === "sh2")).toHaveLength(1);
  });
});

describe("S124-7 ② une ligne de materiel n a pas d identite stable", () => {
  it("aucun id n est pose a la normalisation", () => {
    const z = materialZeileNormalisieren(zeile("sh2", 4));
    expect(z.id).toBeUndefined();
    expect(Object.keys(z).sort()).toEqual(["artikel", "bis", "einheit", "menge", "modus", "von"]);
  });

  it("une suppression DECALE les index : ils ne peuvent pas servir de cle", () => {
    const n = nachweisNormalisieren({
      material: [zeile("sh2", 4), zeile("fa", 1), zeile("bake", 3)],
    });
    expect(n.material.map((m) => m.artikel)).toEqual(["sh2", "fa", "bake"]);
    const apres = materialEntfernen(n, 0);
    // L index 1 designait « fa » ; il designe maintenant « bake ». Une
    // declaration rangee sous « 1 » aurait change d article sans un mot.
    expect(apres.material[1].artikel).toBe("bake");
    // Et `materialSetzen` travaille lui aussi par index, pas par identite.
    const change = materialSetzen(apres, 1, { ...apres.material[1], menge: 9 });
    expect(change.material[1]).toMatchObject({ artikel: "bake", menge: 9 });
  });
});

describe("S124-7 ③ deux declarations d un article donnent leur somme", () => {
  it("le document lit la SOMME, donc une cle de ligne n y changerait rien", () => {
    // 4 + 2 = 6, compte a la main.
    const { mengen } = gemeldetTabelle([{ artikel: "sh2", menge: 4 }, { artikel: "sh2", menge: 2 }]);
    expect(mengen.get("sh2")).toBe(6);
  });

  it("`gemeldetSetzen` tient UNE declaration par article, et c est son contrat", () => {
    // Le comportement que S124-7 vise. Il est VOULU : le formulaire n a
    // qu une case, et S075-3 (ce lot) a justement reuni sous l identifiant du
    // catalogue les entrees qui se dedoublaient.
    let z = gemeldetSetzen({ lnw: {} }, "sh2", 4);
    z = gemeldetSetzen(z, "SH2", 6);
    expect(z.lnw.gemeldet).toEqual([{ artikel: "sh2", menge: 6 }]);
    // Et les metres deja declares survivent au re-reglage (S075-3).
    let f = gemeldetSetzen({ lnw: { gemeldet: [{ artikel: "fa", menge: 1, meter: 350 }] } }, "fa", 2);
    expect(f.lnw.gemeldet).toEqual([{ artikel: "fa", menge: 2, meter: 350 }]);
  });
});
