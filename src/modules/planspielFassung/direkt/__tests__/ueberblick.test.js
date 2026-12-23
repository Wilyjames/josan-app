// C2-ANSCHLUSS-PLAN : les champs que la première vue demande (prets/C2-UEBERBLICK.md), chacun lu, vide, tombé. Données INVENTÉES.
import { describe, expect, it } from 'vitest'
import { fristWerk, tagEnde } from '../fristWerk.js'
import { personDran, traegerJe, ueberblickDazu } from '../form/ueberblick.js'
import { teil } from '../bauer/kom.js'

const fakt = (regel, frist, erste, x = {}) => [regel, 'regel', !x.zu, x.ende || (x.zu ? 'geschlossen' : null), frist, erste, x.zu || null, 0, null]
describe('planspielFassung · direkt · Überblick: Fristen, Beginn des Schritts, Person', () => {
  it('kz.fristen: eingestellt, gemessen, rechtzeitig von erledigt; Berliner Tagesende', () => {
    expect(new Date(tagEnde('2026-12-22')).toISOString()).toBe('2026-12-22T23:00:00.000Z'); expect(new Date(tagEnde('2026-07-01')).toISOString()).toBe('2026-07-01T22:00:00.000Z')
    const l = fristWerk([fakt('ln', '2026-12-22', '2026-12-22T13:00:00Z', { zu: '2026-12-22T15:00:00Z' }), fakt('ln', '2026-12-22', '2026-12-22T11:00:00Z', { zu: '2026-12-23T01:00:00Z' }), fakt('ln', '2026-12-22', '2026-12-22T11:00:00Z'), fakt('ln', '2026-12-20', '2026-12-22T11:00:00Z', { zu: '2026-12-22T12:00:00Z' }), fakt('ln', '2026-12-22', '2026-12-22T11:00:00Z', { zu: '2026-12-22T12:00:00Z', ende: 'nicht_mehr_gemeldet' })], () => 'Nachweis fehlt')
    expect(l).toEqual([{ name: 'Nachweis fehlt', eingestellt: 12, gemessen: 8, rechtzeitig: 1, erledigt: 2, offen: 1, still: 1, zuSpaet: 1 }])
  })
  it('kz.fristen leer: ohne Frist keine Zeile, ohne Erledigtes kein Messwert statt einer 0', () => {
    expect(fristWerk([])).toEqual([]); expect(fristWerk([fakt('a', null, '2026-12-22T11:00:00Z')])).toEqual([]); expect(fristWerk([fakt('a', '2026-12-22', '2026-12-22T11:00:00Z')])[0]).toMatchObject({ gemessen: null, erledigt: 0, rechtzeitig: 0, offen: 1 })
  })
  it('kz.fristen gefallen oder ohne Recht: null; ohne kz wird keines erfunden', async () => {
    expect(fristWerk(null)).toBeNull(); expect(ueberblickDazu({ kz: { stand: [] } }, {}).kz).toEqual({ stand: [], fristen: null }); expect(ueberblickDazu({}, { FRISTWERK: [] })).toEqual({})
    expect(ueberblickDazu({ kz: { stand: [] } }, { FRISTWERK: [{ name: '<A>', eingestellt: 2 }] }).kz.fristen).toEqual([{ name: '&lt;A&gt;', eingestellt: 2 }])
    expect(teil.liefert).toContain('FRISTWERK')
  })
  it('ab.l[i][8]: der echte Beginn; ein Tag ohne Uhrzeit, ein anderer Schritt oder nichts gelesen ist null', () => {
    const lauf = (seit, schritt = 2) => ueberblickDazu({ ab: { l: [['Panne', 0, 2, 4, '', [], '', []]] } }, { ABLAEUFE: { laufend: [{ vorgang: 'k1', schritt: 2 }] }, DRAN: { vorgaenge: [{ id: 'k1', schritt, seit }] } }).ab.l[0][8]
    expect(lauf('2026-12-21T08:12:00.000Z')).toBe('2026-12-21T08:12:00.000Z'); expect(lauf('2026-12-21')).toBeNull(); expect(lauf('2026-12-21T00:00:00.000Z')).toBeNull(); expect(lauf('2026-12-21T08:12:00.000Z', 3)).toBeNull(); expect(lauf(null)).toBeNull()
    expect(ueberblickDazu({ ab: { l: [['Panne', 0, 2, 4, '', [], '', []]] } }, { ABLAEUFE: { laufend: [{ vorgang: 'k1', schritt: 2 }] } }).ab.l[0][8]).toBeNull(); expect(ueberblickDazu({ ab: null }, {}).ab).toBeNull()
  })
  it('lage.person: die eine Person des Profils, das jetzt dran ist; zwei, keine oder Lohn: null', () => {
    const P = { profile: [{ id: 'fuhrpark', personen: { traeger: ['Ada Muster'] } }, { id: 'material', personen: { traeger: ['Ben Beispiel'] } }, { id: 'qm', personen: { traeger: ['Cleo Fremd', 'Dora Muster'] } }, { id: 'lohn', personen: { traeger: ['Emil Muster'] } }, { id: 'lnb', personen: { traeger: ['x@beispiel.test'] } }] }, je = traegerJe(P)
    const wer = (f, D = null) => personDran(f, D, je); expect(wer({ zustaendig: 'fuhrpark' })).toBe('Ada Muster'); expect(wer({ zustaendig: 'fuhrpark', ablauf: { vorgang: 'k1' } }, { vorgaenge: [{ id: 'k1', dran: 'material' }] })).toBe('Ben Beispiel')
    for (const z of ['qm', 'lohn', 'lnb', 'unbekannt', null]) expect(wer({ zustaendig: z }), String(z)).toBeNull(); expect(wer({ zustaendig: 'mitarbeiter', person: 'Fina Muster' })).toBe('Fina Muster'); expect(wer({ zustaendig: 'mitarbeiter' })).toBeNull(); expect(wer({ zustaendig: 'fuhrpark', zustand: 'geschlossen' })).toBeNull()
    const D2 = ueberblickDazu({ f: [{ lage: { wer: 'Fuhrpark' } }, { lage: null }] }, { faelle: [{ zustaendig: 'fuhrpark' }, { zustaendig: 'qm' }], PROFILE: P }); expect(D2.f).toEqual([{ lage: { wer: 'Fuhrpark', person: 'Ada Muster' } }, { lage: null }]); expect(ueberblickDazu({ f: [{ lage: {} }] }, { faelle: [{ zustaendig: 'fuhrpark' }] }).f[0].lage.person).toBeNull()
  })
})
