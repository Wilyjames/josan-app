// ============================================================
//  E5 · U5.2 — LE CARBURANT À TROIS NIVEAUX, ET CELUI QUI NE CLASSE PAS.
//
//  Contrat, verbatim :
//
//      « Carburant à 3 niveaux : consommation réellement mesurée du
//        véhicule, consommation constructeur/configurée, puis moyenne
//        entreprise. La moyenne entreprise peut être affichée mais NE DOIT
//        JAMAIS SERVIR AU CLASSEMENT. »
//
//  LES TROIS NIVEAUX EXISTAIENT DÉJÀ, DISPERSÉS :
//    · le réel   — `(liter / km) * 100`, calculé DANS `fahrzeugEffizienz`
//                  (fuhrpark/effizienz.js) mais ni nommé ni exporté ;
//    · la norme  — `fahrzeug.verbrauch` ;
//    · la maison — `sd.verbrauch`, 8 l/100 pour toute l'entreprise.
//
//  Le premier n'avait pas de nom : il vivait au milieu d'un calcul de score.
//  C'est la forme discrète de la duplication — pas deux implémentations,
//  mais une seule inatteignable, qui en fera naître une deuxième.
//
//  LA RÈGLE QUI COMPTE EST GRATUITE. « La moyenne entreprise ne classe
//  jamais » = G2 sous sa CINQUIÈME forme, et `darfRanken` (U0.3) la tient
//  déjà : la moyenne maison est `geschaetzt`, `darfRanken(geschaetzt)` est
//  faux. Il n'y a rien à écrire — seulement à ne pas contourner.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  les trois niveaux, dans l'ordre, chacun avec sa `lage`.
//   F2  LA RÈGLE : la moyenne maison s'affiche et NE CLASSE PAS.
//   F3  le réel et la norme, eux, peuvent départager.
//   F4  aucun mélange : on ne moyenne pas une mesure avec une estimation.
//   F5  rien du tout → `unbekannt`, jamais une valeur de secours.
//   F6  le coût prend le maillon le plus faible de ses entrées.
//   F7  un prix au litre absent → `unbekannt`, JAMAIS 0 (= gratuit).
//   F8  le réel ne se juge QUE contre la norme DU véhicule — jamais contre
//       la moyenne maison. Un camion n'est pas une camionnette.
//   F9  le poste produit s'assemble tel quel dans `schichtKosten` (U5.1).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  VERBRAUCH_QUELLE, verbrauchJe100, kraftstoffKosten, verbrauchAbweichung,
  LAGE, darfRanken, schichtKosten, KOSTEN_ART, KOSTEN_LABEL, summe,
} from "../logic.js";

const CAMION = { id: "fz-1", verbrauch: 12.5 };     // norme de la fiche
const HAUS = 8;                                      // sd.verbrauch

describe("U5.2 — le carburant à trois niveaux", () => {
  it("F1 · les trois niveaux, dans l'ordre, chacun avec sa `lage`", () => {
    const reel = verbrauchJe100({ messung: { km: 400, liter: 52 }, fahrzeug: CAMION, hausmittel: HAUS });
    expect(reel.quelle).toBe(VERBRAUCH_QUELLE.GEMESSEN);
    expect(reel.wert).toBe(13);                      // 52/400*100
    expect(reel.lage).toBe(LAGE.GEMESSEN);

    const norme = verbrauchJe100({ fahrzeug: CAMION, hausmittel: HAUS });
    expect(norme.quelle).toBe(VERBRAUCH_QUELLE.NORM);
    expect(norme.wert).toBe(12.5);
    expect(norme.lage).toBe(LAGE.BERECHNET);

    const maison = verbrauchJe100({ hausmittel: HAUS });
    expect(maison.quelle).toBe(VERBRAUCH_QUELLE.HAUS);
    expect(maison.wert).toBe(8);
    expect(maison.lage).toBe(LAGE.GESCHAETZT);
  });

  it("F2 · LA RÈGLE : la moyenne maison s'affiche et NE CLASSE PAS", () => {
    const maison = verbrauchJe100({ hausmittel: HAUS });
    expect(maison.wert, "elle s'affiche").toBe(8);
    expect(darfRanken(maison.lage), "…et elle ne departage personne").toBe(false);
    expect(maison.grund, "elle dit d'ou elle vient").toBeTruthy();
  });

  it("F3 · le réel et la norme peuvent départager", () => {
    expect(darfRanken(verbrauchJe100({ messung: { km: 400, liter: 52 } }).lage)).toBe(true);
    expect(darfRanken(verbrauchJe100({ fahrzeug: CAMION }).lage)).toBe(true);
  });

  it("F4 · aucun mélange : une mesure ne se moyenne pas avec une estimation", () => {
    // Le resultat aurait l'air plus sur que sa moitie la plus faible — c'est
    // exactement le mensonge que U0.3 interdit. On DESCEND, on ne melange pas.
    const r = verbrauchJe100({ messung: { km: 400, liter: 52 }, fahrzeug: CAMION, hausmittel: HAUS });
    expect(r.wert, "la mesure seule, pas une moyenne des trois").toBe(13);
    expect([12.5, 8, (13 + 12.5 + 8) / 3]).not.toContain(r.wert);
  });

  it("F5 · rien du tout → `unbekannt`, jamais une valeur de secours", () => {
    const r = verbrauchJe100({});
    expect(r.wert).toBe(null);
    expect(r.lage).toBe(LAGE.UNBEKANNT);
    expect(r.grund).toBeTruthy();
    // une mesure incomplete ne devient pas une mesure
    expect(verbrauchJe100({ messung: { km: 400, liter: 0 } }).wert).toBe(null);
    expect(verbrauchJe100({ messung: { km: 0, liter: 52 } }).wert).toBe(null);
  });

  it("F6 · le coût prend le maillon le plus faible de ses entrées", () => {
    const mesure = verbrauchJe100({ messung: { km: 400, liter: 52 } });
    // distance ESTIMEE + consommation MESUREE -> cout ESTIME
    const p = kraftstoffKosten({ km: 100, kmLage: LAGE.GESCHAETZT, verbrauch: mesure, preisJeLiter: 1.8 });
    expect(p.betrag).toBeCloseTo(100 * 13 / 100 * 1.8, 2);
    expect(p.lage, "l'estimation commande").toBe(LAGE.GESCHAETZT);
    expect(darfRanken(p.lage), "…donc ce cout ne classe pas").toBe(false);

    // distance MESUREE + consommation mesuree -> cout mesure, qui classe
    const q = kraftstoffKosten({ km: 100, kmLage: LAGE.GEMESSEN, verbrauch: mesure, preisJeLiter: 1.8 });
    expect(q.lage).toBe(LAGE.GEMESSEN);
    expect(darfRanken(q.lage)).toBe(true);
  });

  it("F7 · un prix au litre absent → `unbekannt`, JAMAIS 0", () => {
    // Un 0 voudrait dire « le carburant est gratuit ».
    const mesure = verbrauchJe100({ messung: { km: 400, liter: 52 } });
    for (const p of [null, undefined, 0]) {
      const r = kraftstoffKosten({ km: 100, kmLage: LAGE.GEMESSEN, verbrauch: mesure, preisJeLiter: p });
      expect(r.betrag, `prix ${p}`).toBe(null);
      expect(r.lage).toBe(LAGE.UNBEKANNT);
      expect(r.grund).toBeTruthy();
    }
    // …et une distance absente aussi
    expect(kraftstoffKosten({ km: null, verbrauch: mesure, preisJeLiter: 1.8 }).betrag).toBe(null);
  });

  it("F8 · le réel ne se juge que contre la norme DU véhicule", () => {
    // « Un camion n'est pas une camionnette » : l'ecart d'un vehicule a une
    // MOYENNE D ENTREPRISE ne veut rien dire — et servirait pourtant a
    // reprocher quelque chose a quelqu'un.
    const ok = verbrauchAbweichung({ km: 400, liter: 52 }, CAMION);
    expect(ok.vergleichbar).toBe(true);
    expect(ok.echt).toBe(13);
    expect(ok.norm).toBe(12.5);
    expect(ok.abweichung).toBeCloseTo(0.04, 3);

    // sans norme sur la fiche : ON NE JUGE PAS
    const sansNorme = verbrauchAbweichung({ km: 400, liter: 52 }, { id: "fz-2" });
    expect(sansNorme.vergleichbar, "pas de norme -> pas de verdict").toBe(false);
    expect(sansNorme.abweichung).toBe(null);
    expect(sansNorme.grund).toBeTruthy();

    // sans mesure non plus
    expect(verbrauchAbweichung(null, CAMION).vergleichbar).toBe(false);
  });

  it("F9 · le poste s'assemble tel quel dans `schichtKosten` (U5.1)", () => {
    const mesure = verbrauchJe100({ hausmittel: HAUS });      // la maison
    const p = kraftstoffKosten({ km: 120, kmLage: LAGE.BERECHNET, verbrauch: mesure, preisJeLiter: 1.8 });
    expect(p.name).toBe(KOSTEN_LABEL[KOSTEN_ART.KRAFTSTOFF]);
    // il rentre dans une somme U0.3 sans adaptation
    const s = summe([p]);
    expect(s.betrag).toBeCloseTo(120 * 8 / 100 * 1.8, 2);
    expect(s.vergleichbar, "un total bati sur la moyenne maison ne classe pas").toBe(false);
    // …et via l'assembleur de U5.1
    const total = schichtKosten({ [KOSTEN_ART.KRAFTSTOFF]: { betrag: p.betrag, lage: p.lage, grund: p.grund } });
    expect(total.posten.find((x) => x.name === p.name).lage).toBe(LAGE.GESCHAETZT);
  });
});
