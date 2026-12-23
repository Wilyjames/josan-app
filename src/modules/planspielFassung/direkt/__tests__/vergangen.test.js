import { describe, expect, it } from 'vitest'
import { berlin, kwVon } from '../kontext.js'
import { wochenAus, montage, stelle, ereignisseAus, bahnAus } from '../zeit/wochen.js'
import { wocheForm } from '../bauer/zeitreise.js'
const bt = (t) => berlin(Date.parse(t)), Z = (block, tag, name, extra = {}) => ({ block, tag, name, net: 450, baustelle: 'Testdorf', status: '', ...extra }), zaehlt = (e) => e.status !== 'Ausfall'
const kette = { kette: { glieder: [1, 2, 3, 4, 5, 6, 7].map((nr) => ({ nr, label: 'G' + nr, gemessen: nr !== 5, wirksam: 100, istQuelle: nr === 4 ? 90 : 100 })) } }
const lauf = (montag, jeWoche, verlauf = null) => wochenAus({ montag, jeWoche, zaehlt, verlauf, berlinTag: bt, kwVon })
describe('die zwölf vergangenen Wochen', () => {
  it('die Woche beginnt und endet um Mitternacht in Berlin, im Winter, im Sommer und bei der Umstellung ; jeder Eintrag wird höchstens für zwei Wochen gefragt', () => {
    for (const montag of ['2026-12-14', '2026-07-13', '2026-10-19', '2026-03-23']) {
      const t0 = Date.parse(montag + 'T00:00:00Z'), ereignisse = Array.from({ length: 24 * 4 * 11 }, (_, i) => ({ t: new Date(t0 - 2 * 864e5 + i * 9e5 - 1).toISOString(), text: 'x', nach: 'n' })), bis = new Date(t0 + 6 * 864e5).toISOString().slice(0, 10)
      const soll = [0, 0, 0, 0, 0, 0, 0]; for (const e of ereignisse) { const { tag } = bt(e.t); if (tag >= montag && tag <= bis) soll[Math.round((Date.parse(tag) - t0) / 864e5)]++ }
      expect(ereignisseAus({ von: ereignisse[0].t, ereignisse }, montag, bis, bt).tage).toEqual(soll)
    }
    let n = 0; const ereignisse = Array.from({ length: 84 }, (_, i) => ({ t: new Date(Date.UTC(2026, 11, 13, 12) - i * 864e5).toISOString(), text: 'x', nach: 'n' })).reverse()
    wochenAus({ montag: '2026-12-14', jeWoche: () => null, zaehlt, verlauf: { von: ereignisse[0].t, ereignisse }, berlinTag: (t) => { n++; return bt(t) }, kwVon }); expect(n).toBeLessThanOrEqual(12 + 2 * 84)
  })
  it('zwölf Montage, die jüngste zuerst, über Neujahr hinweg; die Stelle ist die des Leitstands', () => {
    expect(montage('2027-01-11')).toHaveLength(12); expect(montage('2027-01-11').slice(0, 3)).toEqual(['2027-01-04', '2026-12-28', '2026-12-21']); expect([1, 2, 12].map(stelle)).toEqual(['vorwoche', 'w:-2', 'w:-12'])
    expect(lauf('2027-01-11', () => null).map((w) => w.kw).slice(0, 3)).toEqual([1, 53, 52])
  })
  it('eine Woche, die nicht im gelesenen Plan steht, ist „nicht gelesen“, nie leer oder 0', () => {
    const w = lauf('2026-12-21', () => null)[0]; expect(w).toMatchObject({ da: false, bahn: null, bs: null }); expect(w.std).toBeUndefined(); expect(w.ng).toContain('Wochenplan'); expect(wocheForm({ stand: 1, wochen: [w] }).w[0]).toMatchObject({ da: 0, std: null, sch: null })
  })
  it('zählt Schichten, Stunden und Personen; abgesagt zählt nicht; ein Fehltag macht die Baustelle rot', () => {
    const e = [Z(0, 0, 'A'), Z(0, 0, 'B'), Z(0, 1, 'A'), Z(0, 2, 'C', { status: 'Ausfall' }), Z(1, 0, 'D', { baustelle: 'Andorf' })]
    const w = lauf('2026-12-21', () => ({ kette, einsaetze: e, durch: (x) => (x.name === 'B' ? false : true), ln: () => true }))[0], [t, a] = w.bs
    expect(t).toMatchObject({ n: 'Testdorf', sch: 2, std: 22.5, leute: ['A', 'B'], aus: 1, fest: 1, nicht: 1, belegt: 2, z: 'x' }); expect(a.z).toBe('ok'); expect(w).toMatchObject({ sch: 3, std: 30, leute: 3 })
  })
  it('ohne gelesene Durchführung keine Farbe und kein „0 gemacht“', () => { const w = lauf('2026-12-21', () => ({ kette, einsaetze: [Z(0, 0, 'A')], durch: null, ln: null }))[0]; expect(w.bs[0]).toMatchObject({ fest: null, belegt: null, z: 's' }); expect(w.ng).toEqual(expect.arrayContaining(['Durchführung', 'Leistungsnachweise'])) })
  it('Bahnhöfe: bewiesene Stunden; Freigabe bleibt geschlossen; nicht gemessen ist nicht 0', () => { const b = bahnAus(kette); expect(b.map((x) => x.std)).toEqual([100, 100, 100, 90, null, null, 100]); expect(b[5].weil).toBe('geschlossen'); expect(b[4].weil).toBe('nicht gelesen'); expect(bahnAus(null)).toBe(null) })
  it('der Verlauf vor seinem ersten Tag ist unbekannt, nicht leer; Tage zählen in Berlin', () => {
    const V = { von: '2026-12-16T10:00:00Z', ereignisse: [{ t: '2026-12-16T10:00:00Z', text: 'x', nach: 'g1' }, { t: '2026-12-20T23:30:00Z', text: 'schon Montag', nach: 'g1' }] }
    expect(ereignisseAus(V, '2026-12-07', '2026-12-13', bt)).toBe(null); expect(ereignisseAus(null, '2026-12-14', '2026-12-20', bt)).toBe(null)
    expect(ereignisseAus(V, '2026-12-14', '2026-12-20', bt)).toMatchObject({ n: 1, ab: '2026-12-16', tage: [0, 0, 1, 0, 0, 0, 0] })
  })
})
