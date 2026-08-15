// ============================================================
//  E5 · U5.1 — LES BRIQUES DE COÛT, CHACUNE AVEC SON ÉTAT.
//
//  Contrat, verbatim :
//
//      « Lohn + Zuschlaege (lohnVoll) · Fahrzeuganteil (kostenmodell
//        auto_tag) · Unterkunft (module) · VMA. each brick carries its
//        data-state (U0.3). »
//
//  Et le mot d'ordre de l'étape : « five bricks of six already exist.
//  DERIVE, NEVER DUPLICATE. »
//
//  CE QUE CETTE UNITÉ NE FAIT PAS : calculer. Les cinq briques ont chacune
//  leur source unique (`lohnVoll`, `kostenmodellRechnen`, `kostenJeKopf`,
//  `vmaRegel`, `calcFuelWeek`). En recalculer une ici créerait une deuxième
//  implémentation — la famille fermée en U0.2, et celle que n°155 vient de
//  rouvrir sous une autre forme.
//
//  POURQUOI L'ÉTAT EST TOUT L'INTÉRÊT. `calcFuelWeek` compte déjà ses échecs
//  (`fails`) : elle SAIT qu'elle ne sait pas. Mais son total sort comme un
//  nombre ordinaire. À l'écran, un « 0 € » qui veut dire « je n'ai pas la
//  donnée » et un « 0 € » qui veut dire « ça ne coûte rien » s'écrivent du
//  même caractère — et le premier fait budgéter dans le vide.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  une brique absente est `unbekannt` — JAMAIS zéro — et elle DIT
//       pourquoi.
//   F2  un vrai zéro reste un zéro : « personne n'est logé » n'est pas
//       « on ignore le coût du logement ».
//   F3  le total sort du calcul ce qu'il ne sait pas, et le NOMME.
//   F4  un total troué s'affiche mais refuse d'être comparé (`vergleichbar`).
//   F5  aucune brique connue → `betrag: null`, surtout pas 0.
//   F6  l'ordre des postes est stable : on compare deux Schichten ligne à
//       ligne, pas en cherchant.
//   F7  le maillon le plus faible commande la `lage` du total.
//   F8  `jeKopf` ne partage QUE ce qui se partage — le salaire de quelqu'un
//       ne se divise pas par le nombre de passagers.
//   F9  un coût réparti DIT par combien il l'a été.
//   F10 U5.4 est déjà là : `lageText` écrit « ca. X, ohne Y — motif ».
// ============================================================
import { describe, it, expect } from "vitest";
import {
  KOSTEN_ART, KOSTEN_LABEL, KOSTEN_REIHENFOLGE, KOSTEN_GETEILT,
  schichtKosten, jeKopf, LAGE, lageText,
} from "../logic.js";

const tt = (x) => x;
const brique = (betrag, lage = LAGE.BERECHNET, grund = "") => ({ betrag, lage, grund });

/** Une Schicht dont TOUT est connu. */
const COMPLET = {
  [KOSTEN_ART.LOHN]: brique(184.5),
  [KOSTEN_ART.FAHRZEUG]: brique(45),
  [KOSTEN_ART.UNTERKUNFT]: brique(32.5),
  [KOSTEN_ART.VMA]: brique(14),
  [KOSTEN_ART.KRAFTSTOFF]: brique(28, LAGE.GEMESSEN),
};

describe("U5.1 — les briques de coût portent leur état", () => {
  it("F1 · une brique absente est `unbekannt`, jamais zéro, et dit pourquoi", () => {
    const sans = { ...COMPLET };
    delete sans[KOSTEN_ART.UNTERKUNFT];
    const r = schichtKosten(sans);
    const uk = r.posten.find((p) => p.name === KOSTEN_LABEL[KOSTEN_ART.UNTERKUNFT]);
    expect(uk.betrag, "surtout pas 0").toBe(null);
    expect(uk.lage).toBe(LAGE.UNBEKANNT);
    expect(uk.grund, "un trou sans motif ne se repare pas").toBeTruthy();
    // …et le total l'a bien SORTI du calcul
    expect(r.betrag).toBeCloseTo(184.5 + 45 + 14 + 28, 2);
  });

  it("F2 · un vrai zéro reste un zéro", () => {
    // « personne n'est loge » (0 EUR, mesure) n'est PAS « on ignore le cout
    // du logement ». C'est la distinction que U0.3 existe pour tenir.
    const r = schichtKosten({ ...COMPLET, [KOSTEN_ART.UNTERKUNFT]: brique(0, LAGE.GEMESSEN) });
    const uk = r.posten.find((p) => p.name === KOSTEN_LABEL[KOSTEN_ART.UNTERKUNFT]);
    expect(uk.betrag).toBe(0);
    expect(uk.lage).toBe(LAGE.GEMESSEN);
    expect(r.fehlend, "rien ne manque").toHaveLength(0);
    expect(r.vollstaendig).toBe(true);
  });

  it("F3 · le total nomme ce qu'il ne sait pas", () => {
    const r = schichtKosten({ [KOSTEN_ART.LOHN]: brique(184.5) });
    expect(r.fehlend.map((f) => f.name).sort()).toEqual([
      KOSTEN_LABEL[KOSTEN_ART.FAHRZEUG], KOSTEN_LABEL[KOSTEN_ART.KRAFTSTOFF],
      KOSTEN_LABEL[KOSTEN_ART.UNTERKUNFT], KOSTEN_LABEL[KOSTEN_ART.VMA],
    ].sort());
    for (const f of r.fehlend) expect(f.grund, `${f.name} sans motif`).toBeTruthy();
  });

  it("F4 · un total troué s'affiche mais refuse d'être comparé", () => {
    // Deux totaux affichent 300 EUR ; l'un est complet, l'autre ignore
    // l'Unterkunft. S'ils se comparent, celui dont on SAIT LE MOINS gagne.
    const troue = { ...COMPLET }; delete troue[KOSTEN_ART.UNTERKUNFT];
    const a = schichtKosten(troue), b = schichtKosten(COMPLET);
    expect(a.betrag, "il s'affiche").not.toBe(null);
    expect(a.vergleichbar, "…mais il ne se compare pas").toBe(false);
    expect(b.vergleichbar).toBe(true);
  });

  it("F5 · aucune brique connue → null, surtout pas 0", () => {
    const r = schichtKosten({});
    expect(r.betrag).toBe(null);
    expect(r.lage).toBe(LAGE.UNBEKANNT);
    expect(r.vollstaendig, "un total vide n'est pas un total complet").toBe(false);
    expect(r.posten).toHaveLength(5);        // les cinq sont NOMMEES, meme vides
  });

  it("F6 · l'ordre des postes est stable", () => {
    const a = schichtKosten(COMPLET).posten.map((p) => p.name);
    const b = schichtKosten({ [KOSTEN_ART.VMA]: brique(14) }).posten.map((p) => p.name);
    expect(a, "on compare deux Schichten ligne a ligne").toEqual(b);
    expect(a).toEqual(KOSTEN_REIHENFOLGE.map((k) => KOSTEN_LABEL[k]));
  });

  it("F7 · le maillon le plus faible commande la `lage` du total", () => {
    const r = schichtKosten({ ...COMPLET, [KOSTEN_ART.VMA]: brique(14, LAGE.GESCHAETZT) });
    expect(r.lage, "une estimation tire tout le total vers elle").toBe(LAGE.GESCHAETZT);
    expect(r.vergleichbar, "…et un total estime ne departage pas").toBe(false);
  });

  it("F8 · `jeKopf` ne partage que ce qui se partage", () => {
    // Le salaire de quelqu'un ne se divise pas par le nombre de passagers.
    const r = jeKopf(COMPLET, 4);
    const par = (art) => r.posten.find((p) => p.name === KOSTEN_LABEL[art]).betrag;
    expect(par(KOSTEN_ART.LOHN), "propre a la personne").toBe(184.5);
    expect(par(KOSTEN_ART.VMA), "propre a la personne").toBe(14);
    expect(par(KOSTEN_ART.FAHRZEUG), "appartient au trajet").toBeCloseTo(45 / 4, 4);
    expect(par(KOSTEN_ART.KRAFTSTOFF), "appartient au trajet").toBeCloseTo(28 / 4, 4);
    expect(KOSTEN_GETEILT).toEqual([KOSTEN_ART.FAHRZEUG, KOSTEN_ART.KRAFTSTOFF]);
  });

  it("F9 · un coût réparti dit par combien", () => {
    // Un chiffre reparti sans dire par combien ne peut pas etre refait —
    // donc pas conteste, donc pas corrige.
    const r = jeKopf(COMPLET, 3);
    expect(r.koepfe).toBe(3);
    const fz = r.posten.find((p) => p.name === KOSTEN_LABEL[KOSTEN_ART.FAHRZEUG]);
    expect(fz.grund).toMatch(/3/);
    // …et une brique inconnue ne devient pas connue en etant divisee
    const sans = { ...COMPLET }; delete sans[KOSTEN_ART.KRAFTSTOFF];
    const r2 = jeKopf(sans, 3);
    expect(r2.posten.find((p) => p.name === KOSTEN_LABEL[KOSTEN_ART.KRAFTSTOFF]).betrag)
      .toBe(null);
  });

  it("F10 · U5.4 est déjà là : `lageText` sait écrire le total troué", () => {
    // « ca. 274 EUR, ohne Unterkunft — Adresse fehlt » : c'est exactement la
    // sortie que le contrat demande a U5.4, et `lageText` (U0.3) l'ecrit
    // sans une ligne de plus.
    const troue = { ...COMPLET };
    delete troue[KOSTEN_ART.UNTERKUNFT];
    const s = schichtKosten(troue);
    const txt = lageText(s, { einheit: "EUR", tt, dezimalen: 2 });
    // NOTE : `lageText(s, { einheit, tt, dezimalen })` prend un OBJET, pas des
    // positions. Mon premier appel passait `tt` en 3e argument — le banc l a
    // attrape avant que l ecran ne l ecrive de travers.
    expect(txt).toMatch(/^ca\. /);                       // approche, donc annonce
    expect(txt).toContain("EUR");
    expect(txt).toContain("ohne");
    expect(txt).toContain(KOSTEN_LABEL[KOSTEN_ART.UNTERKUNFT]);
    expect(txt, "le motif doit y etre").toMatch(/Unterkunft zugeordnet/);

    // …et un total complet ne porte PAS le « ca. » : le marqueur qui apparait
    // partout ne veut plus rien dire.
    expect(lageText(schichtKosten(COMPLET), { einheit: "EUR", tt, dezimalen: 2 }))
      .not.toMatch(/^ca\. /);
  });
});
