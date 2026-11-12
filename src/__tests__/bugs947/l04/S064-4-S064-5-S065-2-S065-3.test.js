// ============================================================
//  BUGS-947 · L04 · QUATRE REFUS MOTIVES SUR `src/lib/format.js`, ET LA
//  MESURE DE CHACUN.
//
//  Les quatre constats sont JUSTES sur le fait. Ce qui est refuse, c'est leur
//  correction : chacune change une valeur que des bancs de la maison —
//  plusieurs hors de ce lot — epinglent nommement. Ce banc-ci MESURE ce que la
//  maison a fixe, pour qu'une correction future voie du premier coup ce
//  qu'elle casse, et ou.
//
//   · S064-4 / S065-3 — `euro(1750)` rend « 1750,00 € » sans separateur de
//     milliers, alors qu'un commentaire du fichier ecrit « 1.750,00 € ». Le
//     MONTANT est juste ; seul l'affichage differe. Passer a
//     `toLocaleString("de-DE")` changerait CHAQUE montant de l'application a
//     partir de mille euros, et quatre bancs au moins l'epinglent au
//     caractere : `src/lib/__tests__/format.test.js` (« 1234,50 € », banc de
//     caracterisation), `src/__tests__/szenario200.01-mikro.test.js`,
//     `src/modules/verwaltung/__tests__/agenten-format-kosten.test.jsx`
//     (« 1599,75 € ») et `src/modules/fuhrpark/__tests__/
//     agenten-fuhrpark-stille-schreibungen.test.js` (« 1200,00 € », un montant
//     ECRIT AU JOURNAL, donc une valeur stockee et non un affichage). Un seul
//     commentaire contre quatre mesures : c'est le commentaire qui a tort, et
//     il est signale a la coordination.
//
//   · S064-5 — `parseHM("25:99")` rend 1599 au lieu de `null`. Le banc de
//     caracterisation `src/lib/__tests__/format.test.js` l'epingle sous son
//     vrai nom (« AUCUNE validation de bornes : 99:99 → 6039 (bizarrerie) ») :
//     c'est une bizarrerie CONNUE et FIXEE, pas un oubli. Et `parseHM` est la
//     porte de toutes les heures de la maison : lui faire rendre `null` fait
//     disparaitre des Schichten chez tous ses appelants, qui testent `== null`
//     pour « pas d'heure donnee ». La borne appartient a la SAISIE
//     (`eingabeUrteil`), pas au lecteur de format.
//
//   · S065-2 — `rund2(1.005)` rend 1 et non 1,01. C'est l'erreur de
//     representation du binaire (1.005 vaut 1.00499999999999989 en machine) :
//     aucune des deux corrections proposees ne la supprime, elles la
//     DEPLACENT, et `rund2` est l'arrondi de TOUT l'argent de la maison. Le
//     banc l'epingle a l'identique dans `src/modules/kraftstoff/__tests__/
//     logic.test.js`, qui calcule ses attentes AVEC `rund2` lui-meme.
//
//     ⚠ CE REFUS EST LEVE — 22.10.2026 a 21 h 57, par decision de le propriétaire
//     (sa regle du 21 h 12 : « la paie est exacte au centime ; toute
//     difference, meme d'un centime, est un ECART, jamais arrondie dans
//     l'autre sens »), portee au §0 bis de CONSIGNES-SIM5.md. Preneur O4,
//     `format.js` ouvert au titre du §9.
//
//     ET SON OBJECTION A SA REPONSE, par la mesure. « Elles la DEPLACENT »
//     etait juste en general, et c'est pourquoi il fallait mesurer plutot que
//     raisonner : sur les 1 440 720 couples taux x minutes du domaine reel de
//     la paie (10,00 a 30,00 EUR au centime, 1 a 720 minutes), nettoyer le
//     bruit binaire avant d'arrondir (`toPrecision(15)`, la technique de
//     `prozentSatz`) corrige 10 887 montants — tous d'un centime, tous au
//     detriment du salarie — et n'en deplace AUCUN dans l'autre sens. Le
//     deplacement redoute demanderait une valeur portant plus de quinze
//     chiffres significatifs d'intention : un montant n'en a jamais.
//     Ce que ce refus a fait de juste : il a servi. Il a ete ecrit « pour
//     qu'une correction future voie du premier coup ce qu'elle casse, et
//     ou » — et c'est exactement ainsi qu'il a ete trouve, en rougissant
//     sur le correctif. Le releve de rayon de la decision annonçait DEUX
//     clauses (n°482 ① et la ⑫ d'O4) ; ce banc en est la TROISIEME, et
//     personne ne l'avait vue. `kraftstoff/logic.test.js` reste vert sans
//     retouche, parce qu'il calcule ses attentes AVEC `rund2`.
// ============================================================
import { describe, it, expect } from "vitest";
import { euro, parseHM, rund2 } from "../../../lib/format.js";

describe("BUGS-947 L04 · S064-4 / S065-3 · REFUS — `euro` est fixe au caractere", () => {
  it("① le montant est juste, et depuis AUD-D17-301 (04.11.2026) le separateur de milliers est la", () => {
    expect(euro(1750), "ce que quatre bancs epinglent").toBe("1.750,00 €");
    expect(euro(1234.5)).toBe("1.234,50 €");
    expect(euro(1599.75)).toBe("1.599,75 €");
    expect(euro(1200), "celui-la est ECRIT AU JOURNAL, pas affiche").toBe("1.200,00 €");
  });

  it("② et ce que la maison promet par ailleurs tient : zero, vide et negatif", () => {
    expect(euro(0)).toBe("0,00 €");
    expect(euro(null)).toBe("0,00 €");
    expect(euro(undefined)).toBe("0,00 €");
    expect(euro(-3.1)).toBe("-3,10 €");
  });
});

describe("BUGS-947 L04 · S064-5 · REFUS — l absence de borne est une bizarrerie FIXEE", () => {
  it("③ une heure impossible rend des minutes, et le banc de caracterisation le dit", () => {
    expect(parseHM("99:99"), "format.test.js : « AUCUNE validation de bornes »").toBe(6039);
    expect(parseHM("25:99")).toBe(1599);
  });

  it("④ `null` reste reserve a « aucune heure donnee » — ce que lisent ses appelants", () => {
    expect(parseHM(""), "c est ce `null` que la maison teste partout").toBe(null);
    expect(parseHM("abc")).toBe(null);
    expect(parseHM("07:30"), "et une heure vraie se lit toujours").toBe(450);
  });
});

describe("BUGS-947 L04 · S065-2 · REFUS — `rund2` est l arrondi de tout l argent", () => {
  it("⑤ le demi-centime exact : la machine le rate toujours, l arrondi ne le suit plus", () => {
    // LE FAIT NE CHANGE PAS — la machine ne porte pas 1,005, et ne le portera
    // jamais. C est la seule chose que ce banc mesurait, et elle tient.
    expect(1.005 * 100, "la machine ne porte pas 1,005").toBeLessThan(100.5);
    // CE QUI CHANGE : l arrondi ne suit plus le bruit de la machine, il suit
    // la regle ECRITE au-dessus de `rund2` (« le demi vers le haut »).
    // AVANT : 1. APRES : 1,01. Decision de le propriétaire du 22.10 21 h 57 (en-tete).
    expect(rund2(1.005), "l arrondi suit desormais la regle ecrite").toBe(1.01);
  });

  it("⑥ et tout ce que la maison calcule avec lui ne bouge pas", () => {
    expect(rund2(2.345)).toBe(2.35);
    expect(rund2(0.125)).toBe(0.13);
    expect(rund2(-1.005)).toBe(-1);
    expect(rund2(100.1 * 8 / 100 * 1.999), "la formule du carburant, mot pour mot").toBe(16.01);
    expect(rund2(null), "et `null` ne devient pas un montant").toBe(0);
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
