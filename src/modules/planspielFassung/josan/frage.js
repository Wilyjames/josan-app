// ============================================================
//  JOSAN UND ZWILLING, EIN KOPF · WAS WIRD GEFRAGT? (S7-EINS, 23.12.2026, clé josan:zwilling_eins_1223). PUR.
//  Six sortes de questions vont au jumeau : « Was brennt heute? », « Was liegt bei mir? », « Was haben wir entschieden? », « Wer kann … einspringen? », « Was passiert, wenn … ausfällt? », et les
//  questions à un chiffre (zahlen.js). Tout le reste rend null : Josan répond comme hier.
//  Ce fichier lit seulement la phrase. Quel lieu, quelle personne, quel véhicule : nommes, contre les noms que la ville a lus.
// ============================================================
import { normalisieren } from '../../../lib/assistent/lesehilfe.js'
import { BUERO_PROFILE } from '../../../lib/assistent/wissen/szenario.js'
import { DROLE_LABEL } from '../../../lib/roles.js'
import { istWert } from './werte1226.js'
import { zahlFrage } from './zahlen.js'

/** « Wer kann am Do. in Süd-West? » → « wer kann am do in sud west » */
export const flach = (t) => normalisieren(String(t || '').replace(/ß/g, 'ss')).replace(/[^a-z0-9]+/g, ' ').trim()

const TAGE = [['montag', 'mo'], ['dienstag', 'di'], ['mittwoch', 'mi'], ['donnerstag', 'do'], ['freitag', 'fr'], ['samstag', 'sonnabend', 'sa'], ['sonntag', 'so']]
export const plusTage = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
const wochentag = (iso) => (new Date(iso + 'T12:00:00Z').getUTCDay() + 6) % 7

/** Le jour nommé dans la phrase, « JJJJ-MM-TT », ou null. Un jour de semaine : le prochain, aujourd'hui compris. */
export function tagAus(text, heute) {
  const roh = String(text || ''), d = /\b(\d{1,2})\.\s?(\d{1,2})\.?(?:\s?(\d{4}|\d{2})\b)?/.exec(roh), n = ` ${flach(roh)} `
  if (d) {
    const j = d[3] ? (d[3].length === 2 ? 2000 + +d[3] : +d[3]) : +heute.slice(0, 4), machen = (jj) => `${jj}-${String(d[2]).padStart(2, '0')}-${String(d[1]).padStart(2, '0')}`
    let t = machen(j); if (Number.isNaN(Date.parse(t + 'T12:00:00Z')) || new Date(t + 'T12:00:00Z').toISOString().slice(0, 10) !== t) return null
    if (!d[3] && (Date.parse(heute) - Date.parse(t)) / 864e5 > 180) t = machen(j + 1)   // « am 2.1. » dit fin décembre : l'année qui vient
    return t
  }
  if (/ ubermorgen /.test(n)) return plusTage(heute, 2)
  if (/ morgen /.test(n) && !/ (heute|am) morgen /.test(n)) return plusTage(heute, 1)
  if (/ heute /.test(n)) return heute
  const i = TAGE.findIndex((w) => w.some((x, k) => (x.length > 2 ? new RegExp(` ${x}s? `).test(n) : k && new RegExp(` am ${x} `).test(n))))
  return i < 0 ? null : plusTage(heute, (i - wochentag(heute) + 7) % 7 + (/ nachste[nr]? woche /.test(n) && (i - wochentag(heute) + 7) % 7 + wochentag(heute) < 7 ? 7 : 0))
}
const TAGWORT = /\d{1,2}\.\s?\d{1,2}\.?(?:\s?(?:\d{4}|\d{2})(?!\d))?|(?<w>heute|übermorgen|uebermorgen|morgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)s?(?!\p{L})|am (?:mo|di|mi|do|fr|sa|so)(?!\p{L})/giu
/** Die Tage, die der Satz nennt, in seiner Reihenfolge ; « heute Morgen » ist heute. */
export function tageIm(text, heute) {
  const roh = String(text || ''), l = []
  for (const m of roh.matchAll(TAGWORT)) { const davor = roh.slice(0, m.index); if (/\p{L}$/u.test(davor) || (/^morgen$/i.test(m[0]) && /(?:heute|am) $/i.test(davor))) continue; const t = tagAus(m[0], heute); if (t && !l.some((x) => x.tag === t)) l.push({ tag: t, davor: flach(davor) }) }
  return l
}
/**
 * Der Zeitraum, den der Satz nennt, innerhalb dessen, was die Stadt rechnet : von heute bis Sonntag (`zurueck` : auch die schon vergangenen Tage der Woche).
 * @returns null : keiner genannt · false : genannt, aber nicht zu rechnen (andere Woche, einzelne Tage auseinander) · { von, bis }
 */
export function zeitIm(text, heute, { zurueck = false } = {}) {
  if (andereWoche(text)) return false
  const n = ` ${flach(text)} `, l = tageIm(text, heute), sonntag = plusTage(heute, 6 - wochentag(heute)), ab = zurueck ? plusTage(heute, -wochentag(heute)) : heute; let z
  if (/ wochenende /.test(n)) { if (l.length || / nachste\w* wochenende | letzte\w* wochenende /.test(n)) return false; z = { von: plusTage(sonntag, -1), bis: sonntag }; if (z.von < ab) z.von = ab }
  else if (!l.length) return null
  else if (l.length === 1) { const t = l[0].tag, w = / (ab|seit|bis)(?: (?:zum|dem|einschliesslich|am))? $/.exec(` ${l[0].davor} `); z = !w ? { von: t, bis: t } : w[1] === 'bis' ? { von: heute, bis: t } : { von: t, bis: sonntag } }
  else { const [a, b] = l.map((x) => x.tag); if (l.length > 2 || a > b || !(/ bis(?: (?:zum|einschliesslich))? $/.test(` ${l[1].davor} `) || / zwischen /.test(n) || plusTage(a, 1) === b)) return false; z = { von: a, bis: b } }
  return z.von < ab || z.bis > sonntag || z.von > z.bis ? false : z
}
/** La phrase parle-t-elle d'un autre temps que la semaine en cours (celle que le moteur joue) ? */
export const andereWoche = (text) => / (nachste[nrs]?|kommende[nrs]?|ubernachste[nrs]?|letzte[nrs]?|vorige[nrs]?) (woche|monat|jahr) | (kw|kalenderwoche) \d+ /.test(` ${flach(text)} `)

const BRENNT = /^(was|wo) brennt( es)?( (heute|jetzt|gerade|diese woche|bei uns|bei mir|am meisten|im plan))*$|^was ist (heute |jetzt |gerade )*(am )?(dringend|dringendsten|kritisch|wichtigsten)$|^welche falle sind (heute |gerade |jetzt )*(offen|dringend)$|^was (blockiert|bremst|behindert|hindert|stoppt)( (uns|mich|die arbeit|den betrieb|heute|gerade|jetzt|diese woche|im moment))*$|^was halt uns( (heute|gerade|jetzt|diese woche))* auf$|^(woran|wo) (hangt|hakt) es( (heute|gerade|jetzt|bei uns|diese woche))*$/
const ENTSCHIEDEN = /^was (haben wir|wurde|ist|hast du|habe ich)( in den letzten (tagen|wochen)| zuletzt| heute| diese woche)* entschieden( worden)?( und was (wurde|ist) (daraus|dabei) ?(geworden|herausgekommen)?)?$|^was (wurde|ist) aus (den|unseren|meinen) (letzten )?entscheidungen( geworden)?$|^(haben|hat) (die|unsere) (letzten? )?entscheidung(en)? (etwas )?(geholfen|gebracht|gewirkt)$/
const LIEGT = /^was (liegt|wartet|ist)( heute| jetzt| gerade)*( noch)? (bei|auf|fur) (mir|mich)( (heute|jetzt|gerade|offen|zu tun))*$|^was (muss|soll) ich (heute |jetzt |als nachstes |zuerst )*(tun|machen|erledigen)$|^was habe ich (heute |jetzt |noch )*zu tun$|^was ist meine nachste aufgabe$|^was ist (heute |jetzt )?(meins|von mir)( heute)?$|^(bitte )?mach(e|en wir)?( bitte)? weiter$|^was kommt (jetzt |fur mich )?als nachstes$|^wie sieht (mein tag|meine lage|es)( heute)?( bei mir)? aus$|^(zeig|zeige)( mir)? (die|meine) lage$|^offne (die|meine) lage$|^was fallt dir( heute| gerade)* auf$|^woran denkst du( gerade| heute)*( mit)?$|^was schlagst du( mir)?( heute| jetzt)* vor$|^was wartet( noch)? auf morgen$|^(was|wer) ist (heute |jetzt |gerade |fur mich )*wichtig( heute| jetzt| fur mich)*$|^worauf muss ich( heute| jetzt)* achten$|^was gibt es( heute)?( bei mir)? neues( bei mir| heute)?$/   // S1 24.12 : die Sätze von Smart (Lage, « Josan denkt mit », « Wartet auf morgen »)
const SPRINGT = / (einspringen|springt ein|springen ein|aushelfen|einspringt) /, ERSATZ = /^(wer|welche[r]?|gibt es|haben wir|wen) .*\b(ersatz|ersetzen|vertreten)\b/
const WENN = /^(?:was (?:passiert|geschieht|ist|ware|waere|wird)(?: denn)?|was wurde passieren|was (?:mache?|tue?) (?:ich|wir)|was machen wir|was tun wir|wie geht es weiter|und was) wenn (.+)$|^(?:und )?wenn (.+)$/
const AUSFALL = / (ausfallt|ausfallen|ausfaellt|ausgefallen|fehlt|krank(?: ist| wird)?|krankmeldet|nicht kommt|nicht kommen kann|nicht da ist|absagt|kaputt(?: ist| geht)?|liegen bleibt|streikt|in die werkstatt muss) *$/
const FULL = new Set('der die das den dem ein eine einen herr herrn frau kollege kollegin mitarbeiter mitarbeiterin person fahrzeug auto wagen transporter bus sprinter mit kennzeichen heute morgen ubermorgen am ab bis sonntag montag dienstag mittwoch donnerstag freitag samstag diese nachste woche plotzlich jetzt auch noch spontan'.split(' '))
const PROFIL = new Set([...BUERO_PROFILE.flatMap((p) => [flach(p), flach(DROLE_LABEL[p])]), 'chefin', 'chef', 'disposition', 'dispo', 'lager', 'einsatzleiter', 'lohnburo', 'qualitatsmanagement', 'fahrgemeinschaften'].filter(Boolean))

/** @returns null | { art: 'brennt' } | { art: 'entschieden' } | { art: 'liegt' } | { art: 'einspringen', text } | { art: 'wenn', wer } | { art: 'zahl', id, zeit? } ; `zeit` : der Satz, wenn er Tage nennt ; `wer` : les mots qui nomment qui ou quoi tombe */
export function frageLesen(text) {
  const n = flach(text); if (!n) return null
  if (BRENNT.test(n)) return { art: 'brennt' }
  if (LIEGT.test(n)) return { art: 'liegt' }
  if (ENTSCHIEDEN.test(n)) return { art: 'entschieden' }
  const w = WENN.exec(n)
  if (w) {
    const satz = ' ' + (w[1] || w[2]), a = AUSFALL.exec(satz); if (!a) return null
    const wer = satz.slice(0, a.index).replace(/ am \d{1,2} \d{1,2}(?: \d{4})?(?= |$)/, ' ').trim().split(' ').filter((x) => x && !FULL.has(x)).join(' ')   // la date part, le numéro d'une plaque reste
    return !wer || PROFIL.has(wer) ? null : { art: 'wenn', wer }   // un profil de bureau : le simulateur des Vertretungen d'hier répond (wissen/szenario.js)
  }
  if (/^(wer|welche[r]?) /.test(n) && SPRINGT.test(` ${n} `) || ERSATZ.test(n)) return { art: 'einspringen', text: String(text) }
  // « Wer kann am … die 325 in … übernehmen? » : un poste, un lieu ou un jour doit être dit (« diese Aufgabe übernehmen » reste chez Josan) ; sans Schicht ouverte, Josan répond qui est libre
  if (/^(wer|welche[r]?) .* (ubernehmen|ubernimmt)$/.test(n) && / (schicht|posten|dienst|\d{3}|am \d{1,2} \d{1,2}|heute|morgen) /.test(` ${n} `) && !/ (aufgabe|anfrage|antrag|kosten) /.test(` ${n} `)) return { art: 'einspringen', text: String(text), nurOffen: true }
  const z = zahlFrage(n); return z ? { art: 'zahl', id: z, ...(istWert(z) ? {} : tageIm(text, '2026-01-01').length || / wochenende /.test(` ${n} `) ? { zeit: String(text) } : {}) } : null
}

/**
 * Qui est nommé ? `namen` : la liste de la ville. Le nom entier, sinon des mots entiers du nom.
 * @returns { i } | { mehrere: [i, …] } (plusieurs portent ce nom : on demande) | null. Jamais une personne devinée.
 */
export function finde(worte, namen) {
  const q = flach(worte), l = (Array.isArray(namen) ? namen : []).map((n) => flach(n)); if (!q) return null
  const ganz = l.flatMap((n, i) => (n && n === q ? [i] : [])); if (ganz.length === 1) return { i: ganz[0] }; if (ganz.length > 1) return { mehrere: ganz }
  const m = q.split(' '), teil = l.flatMap((n, i) => { const t = n.split(' '); return m.every((x) => t.includes(x) || (x.length > 4 && x.endsWith('s') && t.includes(x.slice(0, -1)))) ? [i] : [] })
  return !teil.length ? null : teil.length === 1 ? { i: teil[0] } : { mehrere: teil }
}
/** Le nom de la liste qui se trouve dans la phrase (le plus long gagne) ; −1 si aucun. Mot entier, jamais un bout de mot. */
export function imSatz(text, namen) {
  const t = ` ${flach(text)} `; let best = -1, lang = 0
  ;(Array.isArray(namen) ? namen : []).forEach((n, i) => { const f = flach(n); if (f.length > 2 && f.length > lang && t.includes(` ${f} `)) { best = i; lang = f.length } })
  return best
}
