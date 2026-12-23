// PLANSPIEL-FASSUNG, DIRECT (K10, 23.12.2026) — une clé est tombée : QUELLES maisons ne sont plus sûres, et que montrent-elles ?
//  · une maison qui dépend de la clé garde sa dernière bonne valeur, avec l'heure de SA lecture et le nom de ce qui manque ; sans valeur d'avant : « nicht gelesen » ;
//  · les autres viennent d'être lues et le restent ; une clé que la table (orte.js) ne connaît pas touche toutes les maisons ;
//  · une valeur d'un autre jour ou d'un autre profil n'est pas reprise : « heute » et les droits y seraient faux ;
//  · les Signale (GLOCKE) ne retiennent pas une maison : elle est lue sans eux (innenLauf.js#mitMeldungen) et porte `ohne: ['Signale']`. Seule la maison « Signale »,
//    qui ne vit que d'eux, garde sa dernière lecture.
import { trifft } from '../lauf.js'
import { berlin } from '../kontext.js'
import { HAENGT_AN, GLOCKE } from './orte.js'

const WORT = {
  'app:stammdaten': 'Stammdaten', 'state:anschlaege': 'Aushänge', 'state:antraege': 'Abwesenheiten', 'state:anwesen': 'Anwesenheit', 'state:auditmappen': 'Audit-Mappen', 'state:baustellenfotos': 'Baustellenfotos', 'state:buero': 'Büro', 'state:buerokonfig': 'Büro',
  'state:conf': 'Bestätigungen', 'state:conf2': 'Bestätigungen', 'state:wa': 'Gesendete Nachrichten', 'state:wa_ohne': 'Gesendete Nachrichten', 'state:dateien_status': 'Stand der Dateien', 'state:datencenter': 'Datencenter', 'state:dispomsgs': 'Nachrichten im Büro',
  'state:dokumentationen': 'Dokumentationen', 'state:dokumente': 'Dokumente zur Unterschrift', 'state:durchfuehrung': 'Durchführung', 'state:erloeszuordnung': 'Zuordnung der Erlöse', 'state:fahrgemeinschaft': 'Fahrgemeinschaften', 'state:fahrgemeinschaften': 'Fahrgemeinschaften',
  'state:fahrgemeinschaft_probleme': 'Probleme bei Fahrten', 'state:fahrgemeinschaft_vorschlaege': 'Vorschläge für Fahrten', 'state:finanzen': 'Finanzen', 'state:fuelreq': 'Tankanfragen', 'state:fuelwk': 'Tankwochen', 'state:fuhrpark': 'Fahrzeuge', 'state:ist': 'Ist-Zeiten',
  'state:hinweise': 'Signale', 'state:notifstatus': 'Signale', 'state:notifv2': 'Signale', 'state:kundenkataloge': 'Kataloge der Kunden', 'state:ln': 'Leistungsnachweise', 'state:lohnkosten': 'Kosten je Baustelle', 'state:material': 'Material', 'state:msgs': 'Nachrichten',
  'state:nachtraege': 'Nachträge', 'state:nachweis': 'Nachweise', 'state:qualis': 'Nachweise der Mitarbeiter', 'state:nichtkonformitaeten': 'Abweichungen', 'state:personalakte': 'Personalakte', 'state:projekte': 'Projekte', 'state:rechnreg': 'Rechnungen', 'state:rechnungzuordnung': 'Zuordnung der Rechnungen',
  'state:sonstige_antraege': 'Weitere Anträge', 'state:statistik': 'Statistik', 'state:statistik_befunde': 'Befunde der Statistik', 'state:statistik_entscheidungen': 'Entscheidungen der Statistik', 'state:statistik_wirtschaftregeln': 'Regeln der Statistik', 'state:tankbelegzuordnung': 'Zuordnung der Tankbelege',
  'state:unterkunft': 'Häuser und Betten', 'state:unterkunft_probleme': 'Probleme bei Unterkünften', 'state:unterkunft_vertraege': 'Verträge der Unterkünfte', 'state:unterkunft_zahlungen': 'Zahlungen der Unterkünfte', 'state:unterkunft_zuordnungen': 'Belegung der Betten', 'state:verwaltung': 'Verwaltung', 'state:zeitbefunde': 'Befunde der Zeiten',
}
/** Une clé → son mot pour l'écran ; jamais le code. */
export const wortFuer = (k) => (/^plan:/.test(k) ? 'Wochenplan' : WORT[k] || 'weitere Angaben')
export const worteFuer = (keys) => [...new Set(keys.map(wortFuer))]

const alsTabelle = (k) => 'app_state#' + k, nennt = (liste, k) => liste.some((x) => trifft(x, alsTabelle(k)) || trifft(alsTabelle(k), x))
export const istGlocke = (k) => nennt(GLOCKE, k)
const BEKANNT = Object.values(HAENGT_AN).flat()
/** Les clés tombées qui retiennent CE lieu ; la cloche ne retient que la maison « Signale ». */
export const fallenFuer = (ort, keys) => keys.filter((k) => (istGlocke(k) ? ort === 'signale' : !HAENGT_AN[ort] || !nennt(BEKANNT, k) || nennt(HAENGT_AN[ort], k)))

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
/** Les mots de ce qui manque dans BAU ou EINZEL ; vide : tout est lu. L'autopilote ne décide rien sur une maison qui montre une heure passée. */
export function lochIn(wert) {
  const l = wert && wert.luecke ? Object.values(wert.luecke) : wert && typeof wert === 'object' ? Object.values(wert) : []
  return [...new Set(l.flatMap((x) => (x && Array.isArray(x.fehlt) ? x.fehlt : [])))]
}
