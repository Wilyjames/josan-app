// ============================================================
//  R3.3 (27.10.2026, Befund des Vorlagen-Agenten via Koordinator) — LA
//  COLONNE « AUFSTOCKUNG 8 H » DES DOCUMENTS DE PAIE.
//
//  Depuis le 22.10 le Brutto porte le plancher de 8 h (`mindest`), mais seul
//  le DATEV en avait une ligne : partout ailleurs Grundlohn + Zuschläge +
//  Abw. bez. ne faisait plus le Brutto (mesuré : 279,00 + 0 + 0 → 297,00).
//  Décision : une colonne propre, SEULEMENT quand le document en porte une
//  (comme les colonnes VMA et Nachtrag, décision 40) — un document sans
//  plancher reste celui d'avant, en-tête et octets compris. Elle se pose
//  juste après « Abw. bez. », avant le Brutto qu'elle explique.
// ============================================================
import { geldLinie } from "../../lib/lohn.js";

/** Le document porte-t-il un plancher ? */
export const aufstockungAn = (rows) => (Array.isArray(rows) ? rows : []).some((A) => A && +A.mindest > 0);

/** La somme des planchers des lignes MONTRÉES (jamais d'un total d'ailleurs). */
export const aufstockungSumme = (rows) =>
  geldLinie((Array.isArray(rows) ? rows : []).reduce((s, A) => s + (+(A && A.mindest) || 0), 0));

/** Insère `wert` après l'indice `nach` (« Abw. bez. ») quand `an` ; sinon le
 *  tableau d'origine, intact. */
export const mitAufstockung = (zeile, an, wert, nach = 5) =>
  (an ? [...zeile.slice(0, nach + 1), wert, ...zeile.slice(nach + 1)] : zeile);
