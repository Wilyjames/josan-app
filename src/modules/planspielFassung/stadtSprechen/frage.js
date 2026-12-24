// ============================================================
//  MIT DER STADT SPRECHEN · WAS WIRD GESAGT? (T1, ZWILLING-SMART-1, 24.12.2026, clé zwilling:stadt_sprechen_1224). PUR.
//  « Zeig mir, was morgen gefährlich ist. » « Was droht am Freitag? » « Welche Schichten sind heute in Gefahr? »
//  Ce fichier lit seulement la phrase. Le jour : josan/frage.js#tagAus (heute, morgen, übermorgen, un jour de semaine, une date). Sans jour : la semaine, à partir de maintenant.
//  Tout le reste rend null : Josan lit la phrase comme hier (josan/frage.js#frageLesen).
// ============================================================
import { flach, tagAus, andereWoche } from '../josan/frage.js'

const ZEIT = '(?: (?:heute|morgen|ubermorgen|jetzt|gerade|noch|uns|bei uns|diese woche|bis sonntag|am (?:mo|di|mi|do|fr|sa|so|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)|(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)|am \\d{1,2} \\d{1,2}(?: \\d{2,4})?))*'
/** « zeig mir », « zeig mal », « sag mir », « ich will sehen » : la personne veut VOIR ; la ville y va. */
const ZEIG = /^(?:bitte )?(?:zeige?|zeigt)(?: (?:mir|uns|mal|bitte|doch|in der stadt|im zwilling))* |^ich (?:will|mochte|moechte) sehen /
const VOR = '(?:(?:bitte )?(?:zeige?|zeigt|sage?|nenne?)(?: (?:mir|uns|mal|bitte|doch|in der stadt|im zwilling))* |ich (?:will|mochte|moechte) (?:sehen|wissen) )?'
const SATZ = [
  // « was ist morgen gefährlich », « was wird am Freitag gefährlich », « was morgen gefährlich ist »
  `was (?:ist|wird|ware|waere)${ZEIT} (?:gefahrlich|in gefahr|gefahrdet|riskant|ein risiko)(?: werden)?`,
  `was${ZEIT} (?:gefahrlich|in gefahr|gefahrdet|riskant)${ZEIT} (?:ist|wird|werden kann|sein kann)`,
  // « was droht morgen », « was droht uns am Freitag » (« was droht » seul reste à la liste des cas d'hier)
  `was droht(?: uns)? (?:heute|morgen|ubermorgen|am \\w+(?: \\d{1,2})?(?: \\d{2,4})?|(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag))`,
  `was${ZEIT.slice(0, -1)}+ droht`,
  // « welche Schichten sind morgen in Gefahr », « welche Schichten wackeln morgen »
  `(?:welche|wie viele) (?:schichten|einsatze|baustellen) (?:sind|stehen)${ZEIT} (?:in gefahr|gefahrdet|auf der kippe)`,
  `(?:welche|wie viele) (?:schichten|einsatze|baustellen) wackeln${ZEIT}`,
  `(?:welche|wie viele) (?:schichten|einsatze|baustellen)${ZEIT} (?:in gefahr|gefahrdet) (?:sind|stehen)`,
  // « wo wird es morgen eng / gefährlich », « wo brennt es morgen »
  `wo (?:wird|ist) es${ZEIT} (?:eng|gefahrlich|knapp|kritisch)`,
  `wo es${ZEIT} (?:eng|gefahrlich|knapp|kritisch) (?:wird|ist)`,
  `(?:was|wo) brennt(?: es)? (?:morgen|ubermorgen|am \\w+(?: \\d{1,2})?(?: \\d{2,4})?)`,
  // « was kann morgen schiefgehen / ausfallen »
  `was (?:kann|konnte|koennte)${ZEIT} (?:schiefgehen|schief gehen|ausfallen|platzen|passieren)`,
  // « die Gefahr für morgen », « die Gefahren am Freitag »
  `(?:die |alle )?gefahr(?:en)?(?: (?:fur|von))?${ZEIT}`,
]
const RX = new RegExp(`^${VOR}(?:${SATZ.join('|')})$`)

/**
 * @param text la phrase ; `heute` : « JJJJ-MM-TT » (Berlin)
 * @returns null | { art: 'gefahr', tag: « JJJJ-MM-TT » | null (toute la semaine, à partir de maintenant), zeig: la personne a dit « zeig mir » }
 */
export function sprechenLesen(text, heute) {
  const n = flach(text); if (!n || !RX.test(n) || andereWoche(text)) return null
  const tag = heute ? tagAus(text, heute) : null
  return { art: 'gefahr', tag: tag || null, zeig: ZEIG.test(n + ' ') }
}

/**
 * La porte : la lecture d'hier, plus les phrases de ce fichier quand la clé est allumée. Une phrase que Josan lisait déjà sans jour
 * (« Welche Schichten sind in Gefahr? ») reste à lui : même réponse qu'hier. Avec un jour, ou avec « zeig mir », elle vient ici.
 * @param frageLesen josan/frage.js#frageLesen ; `an` : () => la clé ; `heute` : () => « JJJJ-MM-TT » (Berlin)
 */
export const lesenMit = (frageLesen, an, heute) => (text) => {
  const alt = frageLesen(text); let neu = null
  try { neu = an() ? sprechenLesen(text, heute()) : null } catch { neu = null }
  return neu && (neu.tag || neu.zeig || !alt) ? { ...neu, roh: String(text) } : alt
}

/** « Zeig mir … » dit dans l'assistant : la réponse est là, la ville s'ouvre d'elle-même sur le cas (et sa chaîne) ou sur la maison. Sans « zeig mir » : rien, le bouton de la réponse reste. */
export function hinZeigen(q, f, oeffne) {
  const z = q && q.art === 'gefahr' && q.zeig && f && f.zeig; if (!z) return false
  try { return oeffne(z.fall ? { fall: z.fall, zeig: true } : z) === true } catch { return false }
}
