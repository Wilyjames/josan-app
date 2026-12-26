// SMART-2 · 26.12.2026 (Schalter zwilling:leitstand_1226) — Wily zählt « in Gefahr » wie die Stadt: Der Rechner sagt, was offen ist, eineLage legt es zur Liste der App.
// Ohne den Schalter kommt derselbe Block zurück, und keine Rechnung startet. Hat der Rechner nicht geantwortet, steht offenFehlt da: Dann heißt die Zahl « mindestens ».
import { leitstandAn } from '../direkt/leitstandSchalter.js'
import { offeneListe } from '../leitstand/instrumente1226.js'

const GEMERKT = new WeakMap()   // je gelesener Woche eine Rechnung
const braucht = (q) => !!q && (q.art === 'gefahr' || (q.art === 'zahl' && q.id === 'stunden_gefahr'))

/** @param q die gelesene Frage ; b : die Blöcke der Stadt ; rechne : (f) => die Frage an den Rechner der Stadt */
export async function mitOffen(q, b, rechne) {
  if (!braucht(q) || !leitstandAn() || !b || !b.kern || typeof rechne !== 'function') return b
  let l = GEMERKT.get(b.kern); if (!l) { l = await Promise.resolve(rechne({ art: 'ziel', zid: 'woche' })).then((z) => offeneListe(z, b.kern), () => null); if (l) GEMERKT.set(b.kern, l) }
  return l ? { ...b, offen: l } : { ...b, offenFehlt: true }
}
