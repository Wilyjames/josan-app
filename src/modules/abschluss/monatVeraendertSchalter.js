// ============================================================
//  T44 · 42 PN-20 — L'AVERTISSEMENT EXISTAIT, PERSONNE NE LE RÉVEILLAIT.
//
//  « Der Monat hat sich seit dem Abschluss verändert » est écrit depuis
//  longtemps (MonatsAbschluss.jsx:415) et il est juste. Mais après un Nachtrag
//  ou un Ist validé, AUCUN invalidateQueries(["abschluss"]) ne part de
//  `projekte` ni de `zeitbefund` : l'onglet resté ouvert continue d'afficher
//  les chiffres d'avant, et l'avertissement ne paraît qu'au prochain
//  rechargement. Celui qui vient de changer le mois est justement celui qui
//  devrait le lire tout de suite.
//
//  CLÉ NEUVE, ÉTEINTE : `abschluss:monat_veraendert_hinweis`.
//   AUS (absente, autre valeur, carte illisible) : rien — aucune relecture de
//     plus, l'app d'aujourd'hui octet pour octet.
//   AN : les deux écritures réveillent la clé `["abschluss"]`. Rien d'autre ne
//     change : le calcul de l'écart et la phrase sont ceux qui existent déjà.
//
//  CE QUE CE LOT NE FAIT PAS : il ne touche ni au calcul de l'écart, ni à la
//  phrase, ni à la clôture. Il ne fait que RÉVEILLER un lecteur. C'est tout le
//  point du constat : l'avertissement est juste, il dort.
//
//  Fiche : docs/schalter/abschluss-monat-veraendert-hinweis.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const MONAT_VERAENDERT_HINWEIS = "abschluss:monat_veraendert_hinweis";
export const ABSCHLUSS_QK = ["abschluss"];

let forciert = null;

/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function monatVeraendertAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(MONAT_VERAENDERT_HINWEIS) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function monatVeraendertSetzen(an) { forciert = an == null ? null : !!an; }

/**
 *  Réveille l'onglet Abschluss resté ouvert. Rend `true` quand il a réveillé.
 *  Ne jette JAMAIS : une relecture d'écran qui échoue ne doit pas faire
 *  échouer l'écriture qui vient de réussir.
 */
export function abschlussWecken(queryClient) {
  if (!monatVeraendertAn()) return false;
  try { queryClient.invalidateQueries({ queryKey: ABSCHLUSS_QK }); return true; }
  catch { return false; }   // hors React, ou client absent
}
