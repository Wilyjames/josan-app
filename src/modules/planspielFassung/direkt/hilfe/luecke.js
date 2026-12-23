// PLANSPIEL-FASSUNG, DIRECT (K10, 23.12.2026) — une clé est tombée : QUELLES maisons ne sont plus sûres, et que montrent-elles ?
//  · une maison qui dépend de la clé garde sa dernière bonne valeur, avec l'heure de SA lecture et le nom de ce qui manque ; sans valeur d'avant : « nicht gelesen » ;
//  · les autres viennent d'être lues et le restent ; une clé que la table (orte.js) ne connaît pas touche toutes les maisons ;
//  · une valeur d'un autre jour ou d'un autre profil n'est pas reprise : « heute » et les droits y seraient faux ;
//  · les Signale ne retiennent pas une maison : elle est lue sans eux (innenLauf.js#mitMeldungen), et le Teil « glocke » le dit (`ohne: ['Signale']`).
import { wortFuer as quelleWort } from '../gefallen.js'
import { trifft } from '../lauf.js'
import { berlin } from '../kontext.js'
import { HAENGT_AN, GLOCKE } from './orte.js'

/** Die Wörter, die gefallen.js nicht hat. */
const WORT = {
  'state:anschlaege': 'Aushänge', 'state:auditmappen': 'Audit-Mappen', 'state:buero': 'Büro', 'state:buerokonfig': 'Büro', 'state:wa': 'Gesendete Nachrichten', 'state:dateien_status': 'Stand der Dateien', 'state:dispomsgs': 'Nachrichten im Büro', 'state:dokumentationen': 'Dokumentationen', 'state:nachweis': 'Nachweise', 'state:personalakte': 'Personalakte', 'state:zeitbefunde': 'Befunde der Zeiten',
}
/** Une clé → son mot pour l'écran, le même que dans la liste de la page (gefallen.js) ; jamais le code. */
export const wortFuer = (k) => (istGlocke(k) ? 'Signale' : quelleWort('app_state#' + k) || WORT[k] || 'weitere Angaben')
export const worteFuer = (keys) => [...new Set(keys.map(wortFuer))]

const alsTabelle = (k) => 'app_state#' + k, nennt = (liste, k) => liste.some((x) => trifft(x, alsTabelle(k)) || trifft(alsTabelle(k), x))
export const istGlocke = (k) => nennt(GLOCKE, k)
let bekannt = null; const alleKeys = () => (bekannt ||= Object.values(HAENGT_AN).flat())   // au premier usage : lauf.js importe ce fichier, et orte.js importe lauf.js
/** Les clés tombées qui retiennent CE lieu ; la cloche n'en retient aucun ici (teile/glocke.js). */
export const fallenFuer = (ort, keys) => keys.filter((k) => !istGlocke(k) && (!HAENGT_AN[ort] || !nennt(alleKeys(), k) || nennt(HAENGT_AN[ort], k)))

/**
 * Ce que montre un lieu dont ces clés sont tombées. `davor` : sa réponse d'avant, `am` : quand elle a été lue ; `gilt` : même jour, même profil.
 * → la réponse d'avant avec `fehlt` (les mots) et `seit` (ms), ou une réponse sans contenu qui dit pourquoi.
 */
export function gehalten({ keys, davor = null, am = null, gilt = true }) {
  const fehlt = worteFuer(keys)
  if (!gilt || !davor || !davor.m || typeof (davor.seit ?? am) !== 'number') return { art: 'fehler', fehler: `${fehlt.join(', ')}: nicht gelesen`, fehlt, m: null, alt: null }
  return { ...davor, fehlt, seit: davor.seit ?? am }
}
/** « Stand von 05:12 Uhr » ; l'heure de Berlin. */
export const standSatz = (ms) => `Stand von ${berlin(ms).uhr} Uhr`
/** La valeur d'avant d'une livraison, avec l'heure de sa lecture : celle du passage précédent, ou celle mise de côté quand elle est tombée. */
export function davorVon(K, name) {
  if (K.werte && K.werte.has(name)) return { wert: K.werte.get(name), gelesen: K.zeiten ? K.zeiten.get(name) ?? null : null }
  return (K.letzte && K.letzte.get(name)) || { wert: null, gelesen: null }
}
/** Les mots de ce qui manque dans BAU ou EINZEL ; vide : tout est lu. L'autopilote ne décide rien sur une maison qui montre une heure passée ; les Signale ne portent aucune de ses règles. */
export function lochIn(wert) {
  const l = wert && wert.luecke ? Object.values(wert.luecke) : wert && typeof wert === 'object' ? Object.values(wert) : []
  return [...new Set(l.flatMap((x) => (x && Array.isArray(x.fehlt) ? x.fehlt : [])))].filter((w) => w !== 'Signale')
}
