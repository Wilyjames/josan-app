// PLANSPIEL-FASSUNG, DIRECT : wann wurden die Daten, auf denen der Autopilot steht, WIRKLICH gelesen ? Der Hörer der Seite ist seite/autopilot.js (AUTO.lesung).
//
// Ein Bauer, der neu rechnet, weil EINE Tabelle sich geändert hat, trägt die Uhr dieses Durchgangs ; seine anderen Zutaten können viel älter sein.
// Deshalb zählt die älteste Lesung in der ganzen Kette seines Bedarfs, nicht die Uhr des letzten Bauers.
import { ordnen } from './lauf.js'

/** Worauf er steht: die Fälle und Abläufe (D2), der Rechenkern (Z_kern), Rechte und Regeln des Autopiloten (Z_ged). */
export const AUTOPILOT_BRAUCHT = Object.freeze({ D2: 'Fälle und Abläufe', Z_kern: 'Rechenkern', Z_ged: 'Rechte und Regeln' })

/** Älteste Lesung (ms) hinter einem gelieferten Namen ; null, sobald etwas in der Kette nicht gelesen ist. */
export function wahreLesung(K, teile, name, { von } = ordnen(teile)) {
  const gesehen = new Set(); let alt = Infinity, luecke = false
  const geh = (w) => {
    if (gesehen.has(w)) return; gesehen.add(w)
    const z = K.werte.has(w) ? K.zeiten.get(w) : null
    if (typeof z !== 'number') { luecke = true; return }
    alt = Math.min(alt, z); const t = von.get(w); if (t) for (const b of t.braucht || []) geh(b)
  }
  geh(name); return luecke || alt === Infinity ? null : alt
}
/** Was die Seite bekommt, NACHDEM sie die neuen Daten zeigt: AUTO.lesung(lesungFuerAutopilot(K, teile)). Nur Zeiten und Wörter, keine Daten. */
export function lesungFuerAutopilot(K, teile, braucht = AUTOPILOT_BRAUCHT) {
  if (!K) return { gelesen: null, fehlt: Object.values(braucht) }
  const o = ordnen(teile), fehlt = []; let alt = Infinity
  for (const [name, wort] of Object.entries(braucht)) { const z = wahreLesung(K, teile, name, o); if (z == null) fehlt.push(wort); else alt = Math.min(alt, z) }
  return { gelesen: alt === Infinity ? null : alt, fehlt }
}
