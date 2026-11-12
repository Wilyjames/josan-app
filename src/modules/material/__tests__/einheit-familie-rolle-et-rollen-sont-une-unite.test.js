// ============================================================
//  11.11.2026 · REVUE DU MODULE (M1.c-material) — DEUX LECTEURS DU BESOIN
//  COMPARAIENT LES UNITÉS AVEC LE JUGE LE PLUS ÉTROIT.
//
//  La maison a DEUX tables d'unités, et elle dit laquelle élargit l'autre :
//   · `logic.js#normEinheit` — « m », « Meter », « mtr », « lfm » → meter ;
//     « Stk », « Stück », « St » → stück. Rien d'autre ;
//   · `materialName.js#einheitFamilie` — « MÊMES NOMS DE FAMILLE que
//     `logic.js#normEinheit`, QUE CETTE TABLE ÉLARGIT SANS LA CONTREDIRE »
//     (`materialName.js:168`) : elle ajoute « metern », « pcs », « stck »,
//     « Boxen », « Rollen », « Sets », « Satz »…
//
//  `lagerBedarf.js` — l'alerte du Lager, écrite sur l'ordre de le propriétaire du
//  21.10 (Wortlaut 555 : « que le lagariste sache exactement ce qui manque »)
//  — compare par FAMILLE. Deux autres lecteurs du MÊME besoin comparaient par
//  `normEinheit` :
//   · `radarPlan.planListeJeBaustelle` (la liste sous chaque Vorschlag) ;
//   · `materialWoche.planBedarfJeBaustelle` (le besoin de la semaine
//     suivante dans le récapitulatif — mon propre wagon 5).
//  Conséquence mesurée : un plan qui écrit « Rollen » pour un article dont la
//  fiche dit « Rolle » était déclaré EN CONFLIT. Les deux écrans affichaient
//  alors « Rolle/rollen » et mon récapitulatif retirait l'unité du total
//  d'une Baustelle qui n'en avait qu'une. Un faux désaccord use la confiance
//  aussi sûrement qu'un faux chiffre : au troisième « conflit » inventé,
//  plus personne ne lit l'avertissement du vrai.
//
//  Les deux lisent désormais `einheitFamilie`, la table que la maison a
//  nommée comme l'élargissement de l'autre. Aucun droit touché, aucun
//  fichier à jeton touché. Données fictives.
// ============================================================
import { describe, it, expect } from "vitest";
import { planListeJeBaustelle, planListeFuer } from "../radarPlan.js";
import { planBedarfJeBaustelle } from "../materialWoche.js";

const MONTAG = "2026-11-16";
const BS = "Bahnhof Nord";
const woche = (mat) => [{ monday: MONTAG, blocks: [{ titles: [BS], mat }] }];
const zeile = (inv, mat) => planListeFuer(planListeJeBaustelle(woche(mat), inv, []), BS)[0];
const recap = (inv, mat) => planBedarfJeBaustelle(woche(mat), MONTAG, inv)[0];

const INV_ROLLE = [{ id: "a1", name: "Signalband", bestand: 10, einheit: "Rolle" }];
const INV_STUECK = [{ id: "a1", name: "Leitkegel", bestand: 10, einheit: "Stück" }];

describe("la liste du radar compare les unités par leur FAMILLE", () => {
  it("« Rollen » au plan contre « Rolle » à la fiche n'est PAS un conflit", () => {
    const z = zeile(INV_ROLLE, [{ name: "Signalband", menge: 4, einheit: "Rollen", tag: 0 }]);
    expect(z).toMatchObject({ menge: 4, einheit: "Rolle" });
    expect(z.einheit).not.toContain("/");
  });

  it("« pcs » contre « Stück » non plus", () => {
    const z = zeile(INV_STUECK, [{ name: "Leitkegel", menge: 20, einheit: "pcs", tag: 0 }]);
    expect(z.einheit).toBe("Stück");
  });

  it("« Meter » contre « Stück », lui, reste un conflit, et les deux se disent", () => {
    const z = zeile(INV_STUECK, [{ name: "Leitkegel", menge: 20, einheit: "Meter", tag: 0 }]);
    expect(z.einheit).toContain("/");
    expect(z.einheit.toLowerCase()).toContain("meter");
  });
});

describe("le récapitulatif de la semaine compare de la même façon", () => {
  it("« Rollen » contre « Rolle » : une seule unité, et le total la porte", () => {
    const r = recap(INV_ROLLE, [{ name: "Signalband", menge: 4, einheit: "Rollen", tag: 0 }]);
    expect(r.artikel[0]).toMatchObject({ einheit: "Rolle", einheitKonflikt: false });
    expect(r).toMatchObject({ einheit: "Rolle", einheitenGemischt: false });
  });

  it("« Boxen » contre « Box » non plus", () => {
    const r = recap([{ id: "a1", name: "ATWS-Kiste", bestand: 3, einheit: "Box" }],
      [{ name: "ATWS-Kiste", menge: 2, einheit: "Boxen", tag: 0 }]);
    expect(r.artikel[0].einheitKonflikt).toBe(false);
    expect(r.einheit).toBe("Box");
  });

  it("deux FAMILLES sur un article : le conflit se dit toujours", () => {
    const r = recap(INV_STUECK, [
      { name: "Leitkegel", menge: 20, einheit: "Stk", tag: 0 },
      { name: "Leitkegel", menge: 5, einheit: "Meter", tag: 1 },
    ]);
    expect(r.artikel[0].einheitKonflikt).toBe(true);
  });

  it("deux ORTHOGRAPHES de la même famille au plan ne font pas un conflit", () => {
    const r = recap(INV_STUECK, [
      { name: "Leitkegel", menge: 20, einheit: "Stk", tag: 0 },
      { name: "Leitkegel", menge: 20, einheit: "Stück", tag: 1 },
    ]);
    expect(r.artikel[0].einheitKonflikt).toBe(false);
    expect(r.artikel[0].einheit).toBe("Stück");
  });
});
