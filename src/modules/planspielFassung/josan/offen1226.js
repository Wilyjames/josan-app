// SMART-2 · 26.12.2026 (Schalter zwilling:leitstand_1226) — Wily zählt « in Gefahr » wie die Stadt: Der Rechner sagt, was offen ist, eineLage legt es zur Liste der App.
// Ohne den Schalter kommt derselbe Block zurück, und keine Rechnung startet. Hat der Rechner nicht geantwortet, steht offenFehlt da: Dann heißt die Zahl « mindestens ».
import { leitstandAn } from '../direkt/leitstandSchalter.js'
import { offeneListe } from '../leitstand/instrumente1226.js'
import { istWert } from './werte1226.js'

/** Das Haus „Einsatzleitung“ ist für dieses Profil in Josans eigener Lesung nicht gebaut (am 26.12. gemessen: Fuhrparkleitung). Keine Schicht der Woche hatte dann einen Platz (kern.eo leer), und die Antwort zählte 7 statt 12, ohne ein Wort.
 *  Die Woche selbst ist da: gefahr.js nimmt sie dann aus kern.welt. Was nur dieses Haus weiß (ein Nachweis, der nicht gilt), fehlt weiter ; darum heißt die Zahl „mindestens“. Eine Woche ganz ohne Schicht ist kein Fehler. */
export function hausFehlt(b) {
  const k = b && b.kern, o = b && b.D1 && b.D1.o; if (!k || !Array.isArray(o) || !k.heute || Object.keys(k.eo || {}).length) return false
  const t = Date.parse(k.heute + 'T12:00:00Z'), mo = t - ((new Date(t).getUTCDay() + 6) % 7) * 864e5
  return o.some((x) => { const m = x && x.a === 'schicht' && /(\d\d)\.(\d\d)\.(\d{4})/.exec(`${x.f || ''} ${(x.q || [])[0] || ''}`), d = m ? Date.parse(`${m[3]}-${m[2]}-${m[1]}T12:00:00Z`) : NaN; return d >= mo && d < mo + 7 * 864e5 })
}

const GEMERKT = new WeakMap()   // je gelesener Woche eine Rechnung
/** Fristen, Mehrkosten, Erfahrung, Autopilot (werte1226.js) : die Rechnung der Woche dazu ; was Wilys eigene Lesung nicht hat (der Stand der Motoren, die Fahrtregel), kommt vom Motor der Stadt, wenn er da ist. */
const WOCHE = new WeakMap(), fehltWas = (id, b) => (id === 'motor_fristen' ? !(b.D2 && b.D2.m && b.D2.m.kommt && b.D2.m.kommt.k) : id === 'motor_mehrkosten' ? !b.fahrt : false)
async function mitWert(id, b0, rechne, stadt) {
  let b = b0; if (fehltWas(id, b0)) { const s = await Promise.resolve(stadt(b0.k)).catch(() => null); if (s && s.kern) b = s }
  if (id === 'motor_autopilot') return b
  let w = WOCHE.get(b.kern); if (!w) { w = await Promise.resolve(rechne({ art: 'woche' }, b)).catch(() => null); if (w && w.gelesen) WOCHE.set(b.kern, w) }
  return { ...b, woche: w }
}
const stadtStand = async (k) => { const [M, I] = await Promise.all([import('./lesung.js'), import('../direkt/ich.js')]); return M.standDerStadt(I.profileVonSeite(k)[0]) }
const braucht = (q) => !!q && (q.art === 'gefahr' || (q.art === 'zahl' && q.id === 'stunden_gefahr'))

/** @param q die gelesene Frage ; b : die Blöcke der Stadt ; rechne : (f) => die Frage an den Rechner der Stadt */
export async function mitOffen(q, b, rechne, stadt = stadtStand) {
  if (q && q.art === 'zahl' && istWert(q.id) && leitstandAn() && b && b.kern && typeof rechne === 'function') return mitWert(q.id, b, rechne, stadt)
  if (!braucht(q) || !leitstandAn() || !b || !b.kern || typeof rechne !== 'function') return b
  let l = GEMERKT.get(b.kern); if (!l) { l = await Promise.resolve(rechne({ art: 'ziel', zid: 'woche' })).then((z) => offeneListe(z, b.kern), () => null); if (l) GEMERKT.set(b.kern, l) }
  const haus = hausFehlt(b) ? { hausFehlt: true } : {}
  return l ? { ...b, ...haus, offen: l } : { ...b, ...haus, offenFehlt: true }
}
