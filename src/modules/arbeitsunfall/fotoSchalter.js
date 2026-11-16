// ============================================================
//  T44 · 41 P65 (verdict M6 20261116T153350Z-M6-M3_ma-b-yczm) — LA PHOTO DE LA
//  DÉCLARATION D'ACCIDENT, ROUVERTE ET LIVRÉE ÉTEINTE.
//
//  Le 12.11, l'audit FAUTE-ARBEITSUNFALL-01 avait replié la photo : le serveur
//  ne la gardait pas derrière `lesen.verbandbuch`, donc un file:* que rien ne
//  référence se lisait par les 15 profils Dispo. M1 avait donc posé
//  `fotoDatei: null` en dur. La porte serveur existe depuis (migration
//  20261113432250, `arbeitsunfall_foto_urteil`) : on ne jette pas une fonction
//  prête, on la rallume le jour où quelqu'un le décide.
//
//  CLÉ NEUVE, ÉTEINTE : `arbeitsunfall:foto`.
//   AUS (absente, autre valeur, carte illisible) : l'écran d'aujourd'hui,
//     octet pour octet — AUCUN sélecteur, `fotoDatei: null`. Le repli de M1
//     reste en vigueur tant que la clé est AUS.
//   AN : un sélecteur de photo, et la règle hors ligne de
//     `fuhrpark/fotoAnhang.js` — le binaire n'entre JAMAIS dans la file
//     (n°416) ; sans réseau la saisie part SANS photo et l'écran le dit
//     (FOTO_SPAETER_TEXT).
//
//  La clé ne se confond pas avec `arbeitsunfall:foto_nur_verbandbuch`, qui est
//  la porte SERVEUR (qui a le droit de LIRE une photo déjà posée). Celle-ci dit
//  seulement si l'écran du Mitarbeiter peut en JOINDRE une.
//  Comme elle change un ENVOI, son allumage passe par un essai de geste (R9).
//  Fiche : docs/schalter/arbeitsunfall-foto.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const UNFALL_FOTO = "arbeitsunfall:foto";

let forciert = null;

/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function unfallFotoAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(UNFALL_FOTO) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function unfallFotoSetzen(an) { forciert = an == null ? null : !!an; }
