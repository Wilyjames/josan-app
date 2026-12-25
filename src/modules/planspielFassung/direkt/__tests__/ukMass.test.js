// JUMEAU-2 (25.12.2026) — « Zeit » et la maison Unterkunft disent la même chose : une question tranchée n'y reste pas.
import { describe, it, expect } from 'vitest'
import { fristen } from '../form/rest.js'
import { fristenAus } from '../teile/motoren2.js'
import { mitUnterkunft } from '../form/ukMass.js'
const o = (id, name) => ({ id, name, zustand: 'offen', frist: '26.12.2026', grund: 'g', art: 'person' })
const BAU = { unterkunft: { ort: 'unterkunft', m: { objekte: [o('ohnehaus:1', 'Nord: 2 Personen ohne Unterkunft')] } }, material: { m: { objekte: [o('bedarf:x', 'Helm')] } } }
describe('Zeit : die Fristen der Unterkunft', () => {
  it('die gelesene Antwort ersetzt die Vermutung ; die anderen Häuser bleiben', () => {
    const B = mitUnterkunft(BAU, { unterkunft: { objekte: [o('bedarf:a:Nord', 'Ada')] } })
    for (const l of [fristen(B).map((x) => x[5]), fristenAus(B).map((x) => x.id)]) expect([...l].sort()).toEqual(['bedarf:a:Nord', 'bedarf:x'])
    expect(fristen(mitUnterkunft(BAU, { unterkunft: { objekte: [] } })).map((x) => x[5])).toEqual(['bedarf:x'])
  })
  it('nicht gelesen : alles bleibt', () => { for (const S of [null, {}, { unterkunft: null }]) expect(mitUnterkunft(BAU, S)).toBe(BAU); expect(mitUnterkunft(null, { unterkunft: { objekte: [] } })).toBe(null) })
})
