// ============================================================
//  E9 · U9.1 — CE QUI N'EST PAS ÉVALUABLE NE S'OPTIMISE PAS.
//
//  Contrat, verbatim :
//
//      « L'optimiseur ne travaille que sur les Schichten dont les données
//        sont suffisamment complètes. Les autres apparaissent dans une liste
//        `nicht bewertbar` AVEC LES CAUSES. »
//
//  POURQUOI C'EST LA PREMIÈRE UNITÉ DE E9. Un optimiseur qui accepte des
//  données trouées produit des économies imaginaires : il proposera de
//  déplacer quelqu'un « pour économiser 40 € » alors que le 40 € vient d'un
//  poste manquant compté zéro. **Et comme le chiffre est précis, il sera
//  cru.**
//
//  Toute la campagne a construit de quoi refuser ça : `schichtKosten` (U5.1)
//  rend déjà `vollstaendig` et `fehlend[]`. Rien à réinventer — seulement à
//  s'en servir comme d'une porte.
//
//  ET LA LISTE DES ÉCARTÉS EST LE VRAI PRODUIT DE L'UNITÉ. On croit que
//  l'important est ce qui passe ; c'est l'inverse. `nicht bewertbar` avec ses
//  causes, **c'est la liste des réparations à faire**. Une Schicht écartée
//  faute d'adresse de départ n'est pas un échec de l'optimiseur : c'est un
//  travail identifié, nommé, attribuable. Même geste qu'en U1.5.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  une Schicht complète est évaluable.
//   F2  un total NON COMPARABLE ne l'est pas — même s'il affiche un nombre.
//   F3  trop peu de postes connus → écartée, avec son motif.
//   F4  les deux listes sont TOUJOURS rendues ; leur somme fait le total.
//   F5  chaque écartée porte ses causes, pas seulement son rejet.
//   F6  les réparations sont regroupées et COMPTÉES — « 4 × Keine
//       Startadresse » se répare, « 4 Schichten non évaluables » non.
//   F7  la proportion évaluable est dite : elle seule révèle un optimiseur
//       qui n'a presque rien à se mettre sous la dent.
//   F8  aucune donnée de coût du tout → écartée, pas plantée.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  bewertbarkeit, optimierbareSchichten, reparaturenListe,
  schichtKosten, KOSTEN_ART, KOSTEN_LABEL, LAGE, BEWERTBAR_MIN_POSTEN,
} from "../logic.js";

const b = (betrag, lage = LAGE.BERECHNET) => ({ betrag, lage, grund: "" });
const COMPLET = {
  [KOSTEN_ART.LOHN]: b(184.5), [KOSTEN_ART.FAHRZEUG]: b(45),
  [KOSTEN_ART.UNTERKUNFT]: b(32.5), [KOSTEN_ART.VMA]: b(14),
  [KOSTEN_ART.KRAFTSTOFF]: b(28, LAGE.GEMESSEN),
};
const schicht = (ref, bricks) => ({ ref, kosten: schichtKosten(bricks) });

describe("U9.1 — ce qui n'est pas évaluable ne s'optimise pas", () => {
  it("F1 · une Schicht complète est évaluable", () => {
    const r = bewertbarkeit(schichtKosten(COMPLET));
    expect(r.bewertbar).toBe(true);
    expect(r.bekannt).toBe(5);
    expect(r.fehlend).toHaveLength(0);
    expect(r.grund).toBe("");
  });

  it("F2 · un total NON COMPARABLE n'est pas évaluable", () => {
    // Il AFFICHE un nombre — et c'est bien le piege. Un total troue s affiche
    // (U0.3) mais refuse d etre oppose a un autre ; or un optimiseur ne fait
    // que ca toute la journee.
    const troue = { ...COMPLET }; delete troue[KOSTEN_ART.UNTERKUNFT];
    const k = schichtKosten(troue);
    expect(k.betrag, "il affiche pourtant un montant").not.toBe(null);
    expect(k.vergleichbar).toBe(false);
    const r = bewertbarkeit(k);
    expect(r.bewertbar).toBe(false);
    expect(r.grund).toBe("nicht_vergleichbar");
  });

  it("F3 · trop peu de postes connus → écartée, avec son motif", () => {
    const r = bewertbarkeit(schichtKosten({ [KOSTEN_ART.LOHN]: b(184.5) }));
    expect(r.bewertbar).toBe(false);
    expect(r.bekannt).toBe(1);
    expect(r.grund).toBe("zu_wenige_posten");
    expect(BEWERTBAR_MIN_POSTEN).toBe(3);
  });

  it("F4 · les deux listes sont TOUJOURS rendues", () => {
    // Un optimiseur qui ne rendrait que les evaluables ferait disparaitre le
    // travail a faire — et personne ne saurait pourquoi il propose si peu.
    const troue = { ...COMPLET }; delete troue[KOSTEN_ART.UNTERKUNFT];
    const r = optimierbareSchichten([
      schicht({ id: "a" }, COMPLET),
      schicht({ id: "b" }, troue),
      schicht({ id: "c" }, { [KOSTEN_ART.LOHN]: b(100) }),
    ]);
    expect(r.bewertbar).toHaveLength(1);
    expect(r.nichtBewertbar).toHaveLength(2);
    expect(r.bewertbar.length + r.nichtBewertbar.length).toBe(r.gesamt);
    expect(r.gesamt).toBe(3);
    // les deux listes existent meme quand l'une est vide
    const vide = optimierbareSchichten([]);
    expect(Array.isArray(vide.bewertbar)).toBe(true);
    expect(Array.isArray(vide.nichtBewertbar)).toBe(true);
  });

  it("F5 · chaque écartée porte ses causes", () => {
    const troue = { ...COMPLET }; delete troue[KOSTEN_ART.UNTERKUNFT];
    const r = optimierbareSchichten([schicht({ id: "b" }, troue)]);
    const e = r.nichtBewertbar[0];
    expect(e.ref.id).toBe("b");
    expect(e.bewertung.fehlend).toHaveLength(1);
    expect(e.bewertung.fehlend[0].name).toBe(KOSTEN_LABEL[KOSTEN_ART.UNTERKUNFT]);
    expect(e.bewertung.fehlend[0].grund, "la cause, pas juste le rejet").toBeTruthy();
  });

  it("F6 · les réparations sont regroupées et COMPTÉES", () => {
    // « 4 x Keine Startadresse » se repare. « 4 Schichten non evaluables »
    // ne se repare pas — c'est toute la difference.
    const troue = { ...COMPLET }; delete troue[KOSTEN_ART.UNTERKUNFT];
    const autre = { ...COMPLET }; delete autre[KOSTEN_ART.KRAFTSTOFF];
    const r = optimierbareSchichten([
      schicht({ id: "a" }, troue), schicht({ id: "b" }, troue),
      schicht({ id: "c" }, troue), schicht({ id: "d" }, autre),
    ]);
    const rep = reparaturenListe(r.nichtBewertbar);
    expect(rep[0].anzahl, "la cause la plus frequente d'abord").toBe(3);
    expect(rep[0].name).toBe(KOSTEN_LABEL[KOSTEN_ART.UNTERKUNFT]);
    expect(rep[0].schichten.map((s) => s.id)).toEqual(["a", "b", "c"]);
    expect(rep[1].anzahl).toBe(1);
    expect(rep[1].name).toBe(KOSTEN_LABEL[KOSTEN_ART.KRAFTSTOFF]);
  });

  it("F7 · la proportion évaluable est dite", () => {
    // Elle seule revele un optimiseur qui n'a presque rien a se mettre sous
    // la dent — et qui proposerait donc peu, sans qu'on sache pourquoi.
    const troue = { ...COMPLET }; delete troue[KOSTEN_ART.UNTERKUNFT];
    const r = optimierbareSchichten([
      schicht({ id: "a" }, COMPLET),
      schicht({ id: "b" }, troue), schicht({ id: "c" }, troue), schicht({ id: "d" }, troue),
    ]);
    expect(r.anteilBewertbar).toBe(0.25);
    expect(optimierbareSchichten([]).anteilBewertbar, "rien du tout = pas de proportion")
      .toBe(null);
  });

  it("F8 · aucune donnée de coût → écartée, pas plantée", () => {
    expect(bewertbarkeit(null).bewertbar).toBe(false);
    expect(bewertbarkeit(null).grund).toBe("keine_kosten");
    expect(bewertbarkeit({}).grund).toBe("keine_kosten");
    const r = optimierbareSchichten([{ ref: { id: "x" } }, null]);
    expect(r.nichtBewertbar).toHaveLength(1);
    expect(r.nichtBewertbar[0].bewertung.grund).toBe("keine_kosten");
  });
});
