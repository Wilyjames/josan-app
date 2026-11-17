// ============================================================
//  T44 · 41 P3 P39 (verdict M6 20261116T163138Z-M6-M3_ma-b-cfhu, sur écart
//  CTRL nrli) — LA PHRASE D'AIDE PASSE DERRIÈRE UNE CLÉ.
//
//  Le premier geste du 44 l'avait posée sans clé, en disant que c'était « du
//  texte seul ». CTRL a eu raison : du texte en plus, c'est ce qu'on VOIT qui
//  change. Règle du 44 : tout changement de comportement est livré éteint,
//  même quand il ne touche aucune donnée.
//
//  CLÉ NEUVE, ÉTEINTE : `plan:senden_hinweis`.
//   AUS (absente, autre valeur, carte illisible) : le bouton d'envoi
//     d'aujourd'hui, octet pour octet — aucune phrase longue, aucun `title`.
//   AN : « Planen ist still — senden ist dein Klick » à côté du bouton (et en
//     `title`, pour qui survole ou lit à la voix).
//
//  La règle CSS `.plansend-h` (styles.js) reste en place sous AUS : rien ne la
//  porte, donc rien ne s'affiche. Son retrait serait un 2e geste — même
//  traitement que `plan:wochenplan_ohne_griff` (P37, accepté par M6).
//  Fiche : docs/schalter/plan-senden-hinweis.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const SENDEN_HINWEIS = "plan:senden_hinweis";

let forciert = null;

/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function sendenHinweisAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(SENDEN_HINWEIS) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function sendenHinweisSetzen(an) { forciert = an == null ? null : !!an; }
