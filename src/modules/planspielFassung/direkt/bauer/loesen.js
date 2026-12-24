// JUMEAU-1 · 24.12.2026 — Bauer `loesen` : Die Seite kennt ihre Dinge nur nach Nummer. Hier bekommt jedes offene Ding seine Kennung in der App und die Personen dahinter,
//   damit ein Knopf in der Stadt genau diese Dinge meint (lib/zwilling/loesen/vertrag.js). Liest nichts.
//   Z_loesen = { i: { [Nummer]: Kennung | [Kennungen] }, p: { [Nummer]: [Mitarbeiter-Id] }, s: { Sorte eines Falls: Ursache } }   mehrere: dasselbe Ding liegt in mehreren Häusern oder fasst mehrere zusammen
import { LOEST_SCHALTER, SORTE_URSACHE } from '../../../../lib/zwilling/loesen/vertrag.js'
import { schalterAn } from '../../../../lib/schalterKarte.js'
const L = (x) => (Array.isArray(x) ? x : [])

export function loesenForm(D1, DINGE) {
  const i = {}, p = {}
  L(D1 && D1.o).forEach((d, nr) => {
    if (d.z !== 'x' && d.z !== 'w') return   // was in Ordnung ist, braucht keinen Knopf
    const q = L(DINGE[nr]).map((x) => x && x.o).filter((o) => o && o.id != null), ids = [...new Set(q.map((o) => String(o.id)))]; if (!ids.length) return
    i[nr] = ids.length === 1 ? ids[0] : ids
    const leute = [...new Set(q.flatMap((o) => [o.id, ...L(o.links).map((l) => (l && typeof l === 'object' ? l.id : l))]).map((l) => (/^mitarbeiter:(.+)$/.exec(String(l || '')) || [])[1]).filter(Boolean))]; if (leute.length) p[nr] = leute
  })
  return { i, p, s: SORTE_URSACHE }
}
export const teil = {
  name: 'loesen', braucht: ['D1', 'DINGE'], liefert: ['Z_loesen'], tabellen: [],
  async rechne(K) { return schalterAn(LOEST_SCHALTER) ? { Z_loesen: loesenForm(K.D1, K.DINGE) } : {} },
}
