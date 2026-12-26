// ============================================================
//  MIT DER STADT SPRECHEN · WAS WIRD GESAGT? (T1, ZWILLING-SMART-1, 24.12.2026, clé zwilling:stadt_sprechen_1224). PUR.
//  « Zeig mir, was morgen gefährlich ist. » « Was droht am Freitag? » « Welche Schichten sind heute in Gefahr? »
//  Ce fichier lit seulement la phrase. Le jour : josan/frage.js#tagAus (heute, morgen, übermorgen, un jour de semaine, une date). Sans jour : la semaine, à partir de maintenant.
//  Tout le reste rend null : Josan lit la phrase comme hier (josan/frage.js#frageLesen).
// ============================================================
import { FALL_FRIST_MS } from '../josan/post.js'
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
  // « was passiert, wenn ich nichts tue » : was dann nicht stattfindet, ist genau die Liste der Gefahr (26.12 : darauf kam die ganze Woche, 58 Zeilen)
  `was (?:passiert|geschieht|ist|ware|waere)${ZEIT} wenn (?:(?:ich|wir|man)${ZEIT} (?:gar )?nichts|(?:niemand|keiner)${ZEIT} (?:etwas|was)) (?:tue|tu|tun|tut|mache|machen|macht|unternehme|unternehmen|unternimmt|entscheide|entscheiden|entscheidet)`,
  // « die Gefahr für morgen », « die Gefahren am Freitag »
  `(?:die |alle )?gefahr(?:en)?(?: (?:fur|von))?${ZEIT}`,
]
const RX = new RegExp(`^${VOR}(?:${SATZ.join('|')})$`)

/**
 * @param text la phrase ; `heute` : « JJJJ-MM-TT » (Berlin)
 * @returns null | { art: 'gefahr', tag: « JJJJ-MM-TT » | null (toute la semaine, à partir de maintenant), zeig: la personne a dit « zeig mir » }
 */
// « Mach weiter » : la Schicht en danger suivante de la même question. En mémoire seulement, le temps que la poste garde un cas (josan/post.js#FALL_FRIST_MS).
const WEITER = /^(?:und )?(?:mache?(?: bitte)? weiter|weiter(?: bitte)?|(?:der |die |das )?nachste(?: schicht| fall)?(?: bitte)?|und dann|was noch)$/
let zuletzt = null
/** La dernière réponse « gefährlich » donnée : le jour, « zeig mir » ou non, et à quelle Schicht on en est. null : oublié. */
export function gefahrMerken(q, jetzt = Date.now()) { zuletzt = q ? { tag: q.tag || null, zeig: !!q.zeig, ab: q.ab || 0, seit: jetzt } : null }
export function weiterLesen(text, jetzt = Date.now()) {
  if (!zuletzt || jetzt - zuletzt.seit > FALL_FRIST_MS) { zuletzt = null; return null }
  return WEITER.test(flach(text)) ? { art: 'gefahr', tag: zuletzt.tag, zeig: zuletzt.zeig, ab: zuletzt.ab + 1, weiter: true } : null
}

export function sprechenLesen(text, heute) {
  const w = weiterLesen(text); if (w) return w
  const n = flach(text); if (!n || !RX.test(n) || andereWoche(text)) return null
  const tag = heute ? tagAus(text, heute) : null
  return { art: 'gefahr', tag: tag || null, zeig: ZEIG.test(n + ' ') }
}

/**
 * La porte : la lecture d'hier, plus les phrases de ce fichier quand la clé est allumée. Une phrase que Josan lisait déjà sans jour
 * (« Welche Schichten sind in Gefahr? ») reste à lui : même réponse qu'hier. Avec un jour, ou avec « zeig mir », elle vient ici.
 * @param frageLesen josan/frage.js#frageLesen ; `an` : () => la clé ; `heute` : () => « JJJJ-MM-TT » (Berlin)
 */
// T2 lot 4 : « Was passiert, wenn ich den Urlaub von Ali genehmige? » — le geste AVANT de le faire, sur les dates de son Antrag (genehmigen.js : la phrase de la carte).
// « … wenn ich Ali krank melde? » n'a pas d'Antrag : c'est « wenn Ali ausfällt », que Wily lit déjà.
const VOR_WENN = '(?:was (?:passiert|geschieht|ware|waere|wird|ist)(?: denn)?|was wurde passieren|was folgt|was hangt daran|und was) wenn ', TUT = '(?:genehmige|genehmigen|freigebe|freigeben|bestatige|bestatigen|annehme|annehmen)'
const URLAUB = [new RegExp(`^${VOR_WENN}(?:ich|wir) (?:den |einen )?(?:urlaub|urlaubsantrag) (?:von|fur) (.+?) ${TUT}$`), new RegExp(`^${VOR_WENN}(.+?) (?:den |seinen |ihren )?urlaub (?:bekommt|kriegt)$`)]
const ABWESEND = [new RegExp(`^${VOR_WENN}(?:ich|wir) die abwesenheit (?:von|fur) (.+?) ${TUT}$`)], KRANK = [new RegExp(`^${VOR_WENN}(?:ich|wir) die krankmeldung (?:von|fur) (.+?) ${TUT}$`)], MELDE = new RegExp(`^${VOR_WENN}(?:ich|wir) (.+?) krank ?(?:melde|melden|schreibe|schreiben)$`)
/** null | { art: 'genehmigen', was: 'urlaub'|'krank'|'abwesend', wer, von } | la question « wenn <Name> ausfällt » (josan/frage.js#frageLesen) */
export function gesteLesen(text, frageLesen) {
  const d = / vom (\d{1,2})\.(\d{1,2})\.(\d{4})(?= )/.exec(String(text || '')), n = flach(d ? text.replace(d[0], '') : text); if (!n) return null
  const von = d ? `${d[3]}-${d[2].padStart(2, '0')}-${d[1].padStart(2, '0')}` : null
  for (const [was, l] of [['urlaub', URLAUB], ['krank', KRANK], ['abwesend', ABWESEND]]) for (const rx of l) { const m = rx.exec(n); if (m && m[1]) return { art: 'genehmigen', was, wer: m[1], von, roh: String(text) } }
  const m = MELDE.exec(n), q = m && frageLesen(`Was passiert, wenn ${m[1]} ausfällt?`); return q && q.art === 'wenn' ? q : null
}

export const lesenMit = (frageLesen, an, heute) => (text) => {
  const alt0 = frageLesen(text); let g = null; try { g = !alt0 && an() ? gesteLesen(text, frageLesen) : null } catch { g = null }
  const alt = alt0 || g; let neu = null
  try { neu = an() ? sprechenLesen(text, heute()) : null } catch { neu = null }
  return neu && (neu.weiter ? !alt || alt.art === 'liegt' : neu.tag || neu.zeig || !alt) ? { ...neu, roh: String(text) } : alt   // « weiter » ne prend jamais une phrase que Wily lisait déjà, sauf « Mach weiter » juste après une réponse « gefährlich » : c'est la Schicht suivante (sinon : ce qui attend, S1)
}

/** « Zeig mir … » dit dans l'assistant : la réponse est là, la ville s'ouvre d'elle-même sur le cas (et sa chaîne) ou sur la maison. Sans « zeig mir » : rien, le bouton de la réponse reste. */
export function hinZeigen(q, f, oeffne) {
  const z = q && q.art === 'gefahr' && q.zeig && f && f.zeig; if (!z) return false
  try { return oeffne(z.fall ? { fall: z.fall, zeig: true } : z) === true } catch { return false }
}

/**
 * La ville est arrivée sans ses cas : Wily relit tout seul et complète sa réponse, sans bouton. Pendant ce temps la réponse dit « Ich lese die Fälle noch. ».
 * Une lecture incomplète ne vaut que HALB_MS (josan/lesung.js) : on attend ce temps, puis on relit ; trois fois au plus, ensuite la réponse dit ce qui manque et garde « Noch einmal lesen ».
 * @param o.hole () => blocs ; o.bau (blocs) => réponse ; o.zeig (réponse) => l'écran
 */
export const NOCHMAL = 3
export async function mitFaellen(b, o, { pauseMs = 5200, warte = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const ganz = (x) => !!(x && x.D2 && Array.isArray(x.D2.f)); if (ganz(b)) return o.bau(b)
  let bb = b
  for (let i = 0; i < NOCHMAL && !ganz(bb); i++) { try { o.zeig(await o.bau({ ...bb, liestNoch: true })) } catch { /* l'écran attend la suite */ } await warte(pauseMs); try { bb = (await o.hole()) || bb } catch { /* la prochaine lecture */ } }
  return o.bau(bb)
}
