// ============================================================
//  MT-05 · P064-06 (train 41) — LES DEUX PHRASES DE L'ÉCRAN VERFOLGUNG, PURES.
//  1. La boîte de « Freigabe / Ablehnung zurücknehmen » nommait la personne, la
//     quantité et la Baustelle — mais PAS l'article. Qui décide relisait « 3 Stück »
//     sans savoir de quoi. Le nom de l'article vient en tête, comme dans la boîte
//     du Storno (ligne 520 du même écran).
//  2. Le radar annonçait toujours « offene Vorschläge » : à un seul, l'écran
//     écrivait « 1 offene Vorschläge des Radars ». La phrase suit le nombre.
//  Aucun interrupteur, aucun stockage : deux phrases, rien d'autre.
// ============================================================
import { tt } from "../../i18n.js";

/** La ligne de la boîte « zurücknehmen » : article · quantité (avec son unité) · personne · Baustelle.
 *  La quantité arrive DÉJÀ écrite par l'écran : §17.25 veut que l'unité voyage avec elle, au même endroit. */
export function rueckgabeZeile(artikel, mengeText, maName, baustelle) {
  const name = (artikel && artikel.name) || "";
  return [name, mengeText, maName, baustelle].filter(Boolean).join(" · ");
}

/** « 1 offener Vorschlag des Radars — ansehen », au pluriel au-delà. */
export function vorschlaegeWort(n) {
  return n === 1 ? tt("offener Vorschlag des Radars — ansehen") : tt("offene Vorschläge des Radars — ansehen");
}
