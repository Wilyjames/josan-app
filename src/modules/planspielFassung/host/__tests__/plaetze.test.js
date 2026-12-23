import { describe, it, expect } from 'vitest'
import { aufAltePlaetze, D1_FELDER } from '../plaetze.js'

const ding = (n, l = [], a = 'person', u = '') => ({ a, n, u, l, q: [] })
/** `o` in dieser Reihenfolge ; alles andere nennt die Dinge nach ihrem Rang darin. */
const stadt = (namen, mehr = {}) => {
  const i = (n) => namen.indexOf(n)
  return { bauStand: 'x', o: namen.map((n) => ding(n, n === 'Ada' ? [i('Bus 1'), 'bs.0'] : [])), n: {}, h: { fuhrpark: { r: [{ n: 'Hof', d: [i('Bus 1')] }, { n: 'Weg', d: [] }] } }, def: {}, bs: [{ n: 'Nord', p: [0], r: [[i('Ada')], []] }], ma: [{ n: 'Ada', r: [[i('Bus 1'), i('Ben')]] }],
    fz: [{ i: i('Bus 1'), r: 0, k: 0 }], achseBs: [['Team', '', '']], achseMa: [['Heute', '', '']], bahn: [[[i('Ada')], [i('Ben')], []]], bruecke: { hotel: { r: [[], [i('Ben')], []], x: 0 } }, ...mehr }
}
/** Dieselbe Stadt mit Namen statt Rängen. */
const benannt = (d) => { const n = (l) => l.map((x) => d.o[x].n); return { l: Object.fromEntries(d.o.map((x) => [x.n, x.l.map((q) => (typeof q === 'number' ? d.o[q].n : q))])), h: d.h.fuhrpark.r.map((r) => n(r.d)), bs: d.bs.map((b) => b.r.map(n)), ma: d.ma.map((b) => b.r.map(n)), fz: d.fz.map((f) => d.o[f.i].n), bahn: d.bahn.map((b) => b.map(n)), br: d.bruecke.hotel.r.map(n) } }

describe('neue Häuser auf alten Plätzen', () => {
  const alt = stadt(['Ada', 'Ben', 'Bus 1'])
  it('jeder alte Rang nennt dasselbe Ding wie vorher, Neues steht dahinter, und jeder Verweis zeigt auf dasselbe', () => {
    const neu = stadt(['Cem', 'Bus 1', 'Ada', 'Ben']), vor = JSON.stringify(neu), aus = aufAltePlaetze(alt, neu)
    expect(aus.o.map((x) => x.n)).toEqual(['Ada', 'Ben', 'Bus 1', 'Cem']); expect(benannt(aus)).toEqual(benannt(neu)); expect(JSON.stringify(neu)).toBe(vor)
    expect(aufAltePlaetze(alt, stadt(['Ada', 'Ben', 'Bus 1'])).o.map((x) => x.n)).toEqual(['Ada', 'Ben', 'Bus 1'])
  })
  it('im Zweifel gar nicht: ein Ding, ein Mensch, ein Raum, eine Spalte fehlt oder heißt anders ; ein unbekanntes Feld', () => {
    const N = ['Ada', 'Ben', 'Bus 1'], nie = (n) => expect(aufAltePlaetze(alt, n)).toBe(null)
    nie(stadt(['Ada', 'Bus 1', 'Cem'])); nie(stadt(N, { ma: [{ n: 'Ben', r: [] }] })); nie(stadt(N, { bs: [] })); nie(stadt(N, { achseMa: [['Morgen', '', '']] })); nie(stadt(N, { h: { fuhrpark: { r: [{ n: 'Hof', d: [] }] } } })); nie(stadt(N, { h: {} })); nie(stadt(N, { neues: [1] })); nie(null)
    expect(aufAltePlaetze(null, alt)).toBe(null)
  })
  it('zweimal dasselbe Ding: der Reihe nach ; mehr davon als vorher: nicht zu unterscheiden, also nicht', () => {
    const z = stadt(['Ada', 'Ben', 'Bus 1']); z.o.push(ding('Schein'), ding('Schein')); const n = stadt(['Ben', 'Ada', 'Bus 1']); n.o.push(ding('Schein'), ding('Schein'))
    expect(aufAltePlaetze(z, n).o.map((x) => x.n)).toEqual(['Ada', 'Ben', 'Bus 1', 'Schein', 'Schein']); n.o.push(ding('Schein')); expect(aufAltePlaetze(z, n)).toBe(null)
  })
  it('die Felder der Stadt sind bekannt', () => { expect([...D1_FELDER].sort()).toEqual(['achseBs', 'achseMa', 'bahn', 'bauStand', 'bruecke', 'bs', 'def', 'fz', 'h', 'ma', 'n', 'ng', 'o']) })
})
