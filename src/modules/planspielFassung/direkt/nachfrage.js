// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT — CE QUE LA PAGE DEMANDE SEULEMENT QUAND ON L'OUVRE (K7, 23.12.2026, ordres 131, 133 et 149 du Chef : le Leitwerk était trop lent).
//  Mesuré en production : 130 lectures du Verlauf (dix semaines) et 27 essais de réglages à chaque ouverture, pour des écrans que personne n'avait ouverts.
//   · le Verlauf : à l'ouverture, les VERLAUF_TAGE derniers jours ; plus loin, quand la page le demande (« verlauf-ab:JJJJ-MM-TT ») ;
//   · l'effet des réglages (teile/einst_wirkung.js) : quand « Einstellungen » s'ouvre (« einst-wirkung »).
//  La demande passe par `wecken`, comme une table changée : elle suit le même chemin vers le Worker, et seul le Teil visé est refait. Pur : aucun import.
// ============================================================
export const VERLAUF_TAGE = 14
const AB = /^verlauf-ab:(\d{4}-\d{2}-\d{2}|)$/, WIRKUNG = 'einst-wirkung'
/** Ce qui a été demandé depuis que ce moteur vit : le plus vieux jour voulu (null : seulement l'ouverture ; '' : tout), l'effet des réglages. */
export const GEFRAGT = { ab: null, wirkung: false }
/** EWIRK tant que personne n'a ouvert « Einstellungen » : rien n'est demandé au serveur, et la page dit que l'effet se calcule (teile/einstellen.js). */
export const OFFEN = Object.freeze({})
/** Une page qui ne sait pas demander (`gezeigt` sans `fragt`) : tout est demandé pour elle, sinon « wird gerechnet » y resterait. */
export const OHNE_FRAGE = Object.freeze(['verlauf-ab:', WIRKUNG])
/** Le message de la page → les noms pour `wecken` ; null : elle veut tout relire. */
export const nameVon = (d) => (AB.test('verlauf-ab:' + (d && d.verlaufAb)) ? ['verlauf-ab:' + d.verlaufAb] : d && d.wirkung ? [WIRKUNG] : null)
/** Les noms reçus par `wecken` : une demande est notée et devient « ce Teil est à refaire » ; tout le reste passe tel quel. */
export function nachfragen(namen) {
  let neu = null
  for (const n of namen) {
    const m = AB.exec(n); if (!m && n !== WIRKUNG) continue
    if (!neu) neu = new Set(namen)
    neu.delete(n)
    if (m) { if (GEFRAGT.ab === null || m[1] < GEFRAGT.ab) GEFRAGT.ab = m[1]; neu.add('nochmal:verlauf_roh') } else { GEFRAGT.wirkung = true; neu.add('nochmal:einst_wirkung') }
  }
  return neu || namen
}
