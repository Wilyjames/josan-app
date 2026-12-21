// ============================================================
//  T44 · 41 C8, second geste (verdict CTRL 21nn, message M6
//  20261116T164611Z-M6-M3_ma-b-7y87, point 2) — LE COMPTE DE BUREAU PORTE SA
//  FICHE DANS L'ACTEUR DU JOURNAL, DERRIÈRE UNE CLÉ.
//
//  Le premier geste du 44 l'avait posé SANS clé, et M6 l'avait d'abord
//  accepté : « un journal doit porter son vrai acteur, et une clé AUS le
//  laisserait faux ». CTRL a tranché l'inverse, et c'est la règle du 44 qui
//  l'emporte : tout changement de comportement est livré éteint. Une entrée
//  de journal qui gagne un champ est un changement de comportement — et le
//  jour où ce champ serait faux, il faut pouvoir l'éteindre sans redéployer.
//
//  CLÉ NEUVE, ÉTEINTE : `verlauf:akteur_ma_id`.
//   AUS (absente, autre valeur, carte illisible) : `verlaufAkteur` d'avant,
//     octet pour octet — aucun `maId` sur l'acteur d'un compte de bureau.
//   AN : le compte de bureau porte `maId` (account.mitarbeiter_id), la même
//     source que la session du Mitarbeiter.
//
//  Fiche : docs/schalter/verlauf-akteur-ma-id.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const AKTEUR_MA_ID = "verlauf:akteur_ma_id";

let forciert = null;

/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function akteurMaIdAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(AKTEUR_MA_ID) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function akteurMaIdSetzen(an) { forciert = an == null ? null : !!an; }
