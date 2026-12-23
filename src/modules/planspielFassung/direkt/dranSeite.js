// PLANSPIEL-FASSUNG, DIRECT · K5 — was die Seite von einer Übergabe wissen muss: `UEBERGABE.nimm(dranSeite(…))` in seite/uebergabe.js. PUR und klein,
// damit der Host es gleich nach dem Teil `dran` schicken kann, ohne auf die Fälle zu warten: die Zuordnung Fall ↔ Vorgang ist schon da, nur die Hand ist neu.
import { dranFuerFall } from './dran.js'
const L = (x) => (Array.isArray(x) ? x : [])
/** @param {object} o faelle: FAELLE (Liste oder { faelle }) ; dran: DRAN (mit `hand`, den Übergaben seit der letzten Lesung). null: nicht gelesen, die Seite behält ihren Stand. */
export function dranSeite({ faelle = null, dran = null } = {}) {
  if (!dran || L(dran.nichtGelesen).length) return null
  const F = Array.isArray(faelle) ? faelle : L(faelle && faelle.faelle), f = {}, zu = new Map()
  for (const x of F) { const q = dranFuerFall(x, dran); if (!q || !q.profil) continue; f[x.id] = { profil: q.profil, fuer: q.fuer, gemessen: q.gemessen }; if (q.vorgang && !zu.has(q.vorgang)) zu.set(q.vorgang, x.id) }
  return { um: dran.gelesen, f, h: L(dran.hand).filter((h) => h.von && h.nach).map((h) => ({ ...h, fall: zu.get(h.id) || null })) }
}
