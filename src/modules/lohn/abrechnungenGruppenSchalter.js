// ============================================================
//  T44 · P1 P12 (verdict M6 20261116T154953Z-M6-M3_ma-b-xzpv, point 5) —
//  LE REGROUPEMENT DES LOHNABRECHNUNGEN PASSE DERRIÈRE UNE CLÉ.
//
//  `lohnabrechnungenGruppen` (modules/lohn/lohnabrechnungen.js) était livrée
//  depuis le 40 SANS APPELANT ; App.jsx gardait son groupement en ligne. Le
//  premier geste du 44 l'a branchée sans clé, en disant que la règle était la
//  même (maId sinon nom). M6 a tranché : règle du 44, TOUT changement de
//  comportement est livré éteint, même quand on le croit identique.
//
//  CLÉ NEUVE, ÉTEINTE : `lohn:abrechnungen_gruppen`.
//   AUS (absente, autre valeur, carte illisible) : le groupement en ligne
//     d'avant, octet pour octet — même regroupement, même filtre de recherche,
//     même tri par nom des Stammdaten.
//   AN : le fabricant unique `lohnabrechnungenGruppen`.
//
//  Fiche : docs/schalter/lohn-abrechnungen-gruppen.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const ABRECHNUNGEN_GRUPPEN = "lohn:abrechnungen_gruppen";

let forciert = null;

/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function abrechnungenGruppenAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(ABRECHNUNGEN_GRUPPEN) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function abrechnungenGruppenSetzen(an) { forciert = an == null ? null : !!an; }
