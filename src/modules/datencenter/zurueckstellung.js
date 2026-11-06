// ============================================================
//  K3/fn-datencenter : REPORTER UNE AUFFÄLLIGKEIT (`wiedervorlage`).
//
//  « Un report ne revient qu'à sa date ou sur un fait nouveau » (aktionsplan.js).
//  Le report est une commodité DE CET APPAREIL (comme un filtre mémorisé) : il
//  ne touche ni le registre ni les données des autres, donc il ne passe par
//  aucune porte et ne se trace pas. Ce que le report ne fait jamais : il ne
//  ferme rien — la veille continue de trouver l'anomalie, on ne l'a que
//  rangée. Le stockage du navigateur peut manquer : alors rien n'est rangé.
// ============================================================
import { wiedervorlage } from "../../lib/dokument/aktionsplan.js";

export const ZURUECK_KEY = "josan.datencenter.zurueckgestellt";

/** L'empreinte du fait au moment du report : la même anomalie avec les mêmes
 *  pièces et les mêmes valeurs. Un fait nouveau la change. */
export function faktVon(a) {
  return JSON.stringify([a && a.id, a && a.wurzeln, a && a.werte]);
}

/** Cette anomalie est-elle encore rangée aujourd'hui ? (`heute` : AAAA-MM-JJ) */
export function ausgeblendet(report, a, heute) {
  if (!report) return false;
  return !wiedervorlage({ bis: report.bis, fakt: report.fakt }, { heute, faktJetzt: faktVon(a) }).zurueck;
}

export function zurueckLesen() {
  try {
    const o = JSON.parse(localStorage.getItem(ZURUECK_KEY) || "{}");
    return o && typeof o === "object" && !Array.isArray(o) ? o : {};
  } catch { return {}; }
}
export function zurueckSchreiben(o) {
  try { localStorage.setItem(ZURUECK_KEY, JSON.stringify(o)); return true; } catch { return false; }
}
