// SMART-2 · 26.12.2026 (Schalter zwilling:leitstand_1226) — Wily zählt « in Gefahr » wie die Stadt: Der Rechner sagt, was offen ist, eineLage legt es zur Liste der App.
// Ohne den Schalter kommt derselbe Block zurück, und keine Rechnung startet. Hat der Rechner nicht geantwortet, steht offenFehlt da: Dann heißt die Zahl « mindestens ».
import { leitstandAn } from '../direkt/leitstandSchalter.js'
import { offeneListe } from '../leitstand/instrumente1226.js'

/** Das Haus „Einsatzleitung“ ist für dieses Profil in Josans eigener Lesung nicht gebaut (am 26.12. gemessen: Fuhrparkleitung). Keine Schicht der Woche hatte dann einen Platz (kern.eo leer), und die Antwort zählte 7 statt 12, ohne ein Wort.
 *  Die Woche selbst ist da: gefahr.js nimmt sie dann aus kern.welt. Was nur dieses Haus weiß (ein Nachweis, der nicht gilt), fehlt weiter ; darum heißt die Zahl „mindestens“. Eine Woche ganz ohne Schicht ist kein Fehler. */
export function hausFehlt(b) {
  const k = b && b.kern, o = b && b.D1 && b.D1.o; if (!k || !Array.isArray(o) || !k.heute || Object.keys(k.eo || {}).length) return false
  const t = Date.parse(k.heute + 'T12:00:00Z'), mo = t - ((new Date(t).getUTCDay() + 6) % 7) * 864e5
  return o.some((x) => { const m = x && x.a === 'schicht' && /(\d\d)\.(\d\d)\.(\d{4})/.exec(`${x.f || ''} ${(x.q || [])[0] || ''}`), d = m ? Date.parse(`${m[3]}-${m[2]}-${m[1]}T12:00:00Z`) : NaN; return d >= mo && d < mo + 7 * 864e5 })
}

const GEMERKT = new WeakMap()   // je gelesener Woche eine Rechnung
const braucht = (q) => !!q && (q.art === 'gefahr' || (q.art === 'zahl' && q.id === 'stunden_gefahr'))

/** @param q die gelesene Frage ; b : die Blöcke der Stadt ; rechne : (f) => die Frage an den Rechner der Stadt */
export async function mitOffen(q, b, rechne) {
  if (!braucht(q) || !leitstandAn() || !b || !b.kern || typeof rechne !== 'function') return b
  let l = GEMERKT.get(b.kern); if (!l) { l = await Promise.resolve(rechne({ art: 'ziel', zid: 'woche' })).then((z) => offeneListe(z, b.kern), () => null); if (l) GEMERKT.set(b.kern, l) }
  const haus = hausFehlt(b) ? { hausFehlt: true } : {}
  return l ? { ...b, ...haus, offen: l } : { ...b, ...haus, offenFehlt: true }
}
