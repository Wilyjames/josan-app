// ============================================================
//  06.11.2026 · ORDRE DE LE PROPRIÉTAIRE (hotfix prod) — UN SEUL BOUTON
//  « WOCHENPLAN BESTÄTIGEN », ET APRÈS UN UPDATE, SEULEMENT L'UPDATE.
//
//  Mot pour mot : « non ca doit etre eindeutig..ca doit etre comprehensible
//  ca doit etre Wochenplan bestätigen » ; « attention lorsqu on a bestätigt
//  le wochenplan..s il ya encore un update apres le bestätigung en clikan sur
//  ce bouton ce n est que l update qu on bestätigen ..plus tout le plan a
//  nouveau ».
//
//  Remplace la décision du 03.11 (0b60cc9f6, « DESIGN PLAN ») qui laissait,
//  à l'état « geändert », un seul « Ansehen » : la Schicht mise à jour se
//  re-confirmait carte par carte.
//
//  CE QUE LE CLIC CONFIRME, et rien d'autre :
//    · `faellige`     — offen/pendeln, pas encore finies (le juge de toujours,
//                       `faelligeVon`) : la semaine envoyée au premier clic,
//                       la Schicht AJOUTÉE puis renvoyée ensuite ; en mode
//                       update, offen seulement (un « pendeln » reste) ;
//    · `aktualisiert` — « geändert » (confirmée, puis modifiée et renvoyée),
//                       pas encore finie : chacune par la porte individuelle,
//                       qui garde l'empreinte du changement.
//  Une Schicht déjà « bestätigt » n'est jamais réécrite : son horodatage reste.
// ============================================================
import { faelligeVon, geaenderteVon, selbstAntwortErlaubt, neueSeitBestaetigung } from "./logic.js";

/** Ce que « Wochenplan bestätigen » va confirmer. Fonction pure. */
export function wochenplanListe(week, name, statusMap, { now = new Date(), ausser = null, conf2 = null } = {}) {
  if (!week || !name) return { faellige: [], aktualisiert: [] };
  const ohne = (l) => (typeof ausser === "function" ? l.filter((e) => !ausser(e)) : l);
  const map = statusMap || new Map();
  const aktualisiert = ohne(geaenderteVon(week, name, map).filter((e) => selbstAntwortErlaubt(e, week.monday, now)));
  let faellige = ohne(faelligeVon(week, name, map, now));
  //  hotfix 06.11 b) (m2, cas R7) : en mode update, « ce n'est que l'update »
  //  — les Schichten mises à jour et celles jamais répondues (ajoutées). Un
  //  « pendeln » est une réponse du MA : le clic d'un update ne l'écrase pas.
  //  R7' (contre-relecture) : le mode update se lit aussi à la semaine DÉJÀ
  //  confirmée (conf2 gedeckt) — pendeln, puis une Schicht ajoutée et renvoyée.
  const schonBestaetigt = !!(conf2 && neueSeitBestaetigung(week, name, conf2, map).am);
  if (aktualisiert.length || schonBestaetigt) faellige = faellige.filter((e) => ((map.get(e.id) || { st: "offen" }).st) === "offen");
  return { faellige, aktualisiert };
}

/**
 *  L'acte. `woche` confirme la liste `faellige` en un lot ; `einzeln`
 *  confirme UNE Schicht (la porte de la carte). Rend le nombre confirmé.
 */
export async function wochenplanBestaetigen({ liste, woche, einzeln }) {
  const { faellige, aktualisiert } = liste;
  if (faellige.length) await woche(faellige);
  for (const e of aktualisiert) await einzeln(e);
  return faellige.length + aktualisiert.length;
}
