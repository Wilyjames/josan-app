// Eine offene Panne im Fuhrpark bleibt ein Fall, auch wenn kein Ablauf mehr sie trägt (die alten Abläufe sind ausgeblendet). Berührt sie eine Schicht, sieht die Einsatzleitung sie auch.
import { describe, expect, it } from 'vitest'
import { panne, schaden } from '../faelle/betrieb.js'
import { hilfen } from '../faelle/hilfe.js'

const MO = '2026-12-21', min = (t, u) => Date.parse(`${t}T${u}:00+01:00`) / 60000, WK = 'kw'
function welt({ ereignisse, belegt = [{ ressourceId: 'f6', personId: 'p1', rolle: 'fahrer', segment: { von: min(MO, '00:00'), bis: min('2026-12-28', '00:00') } }], punkte = [], FP } = {}) {
  const o = (id, x) => ({ id, name: id, zustand: 'offen', links: [], gesten: [], ...x })
  const WO = { welt: { engagements: [1, 3, 4].map((d) => ({ engagementId: `kw|2|${d}`, baustelle: 'Testdorf', segment: { von: min(`2026-12-${21 + d}`, '07:00'), bis: min(`2026-12-${21 + d}`, '15:30') }, posten: [{ funktion: '100', anzahl: 1 }] })), personal: { zuteilungen: [1, 3, 4].map((d) => ({ engagementId: `kw|2|${d}`, ressourceId: 'p1', rolle: '100' })) }, fahrzeug: { belegt } } }
  const K = { heute: '2026-12-23', jetzt: min('2026-12-23', '10:00') * 60000, montag: MO, kw: 52, ABL: { punkte }, WO, BAU: { fuhrpark: { m: { objekte: [o('fahrzeug:f6', { name: 'XX-YY 6 · Bus 6', gesten: [{ name: 'Fahrzeug öffnen', ziel: '/?ort=%2Ffuhrpark' }] }), o('fahrzeug:f5', { name: 'XX-YY 5 · Bus 5' }), o('panne:e6', { grund: 'Die Kosten sind noch nicht geschätzt.' })] } } } }
  const FW = { WK, WO, maMap: new Map([['p1', 1]]), iso: (t) => t, de: (t) => t.slice(0, 10).split('-').reverse().join('.'), bauId: (e) => 'schicht:' + e.split('|').slice(1).join('-'), startF: (ort, was, stunden, zustand) => ({ ort, was, stunden, zustand }), ge: (x) => ((x && x.gesten) || []), FP: FP === undefined ? { ereignisse } : FP }
  return { K, FW, H: hilfen(K, FW) }
}
const P = (id, fahrzeugId, x = {}) => ({ id, fahrzeugId, typ: 'panne', datum: '2026-12-23', createdAt: '2026-12-23T07:10:00.000Z', panneStatus: 'gemeldet', ...x })

describe('Panne ohne Ablauf', () => {
  it('ist ein Fall, nennt das Fahrzeug und die Schichten, die noch kommen', () => {
    const f = schaden(welt({ ereignisse: [P('e6', 'f6')] }))
    expect(f).toMatchObject({ id: 'panne-e6', sorte: 'Panne oder Schaden', titel: 'XX-YY 6 · Bus 6: Panne gemeldet', objekt: 'fahrzeug:f6', baustelle: 'Testdorf', zustaendig: 'fuhrpark', fristIso: '2026-12-24', ablauf: null })
    expect(f.objekte).toEqual(['fahrzeug:f6', 'panne:e6', 'schicht:2-3', 'schicht:2-4']); expect(f.stundenText).toBe('2 Schichten dieser Woche mit diesem Fahrzeug')
    expect(f.auchBei.einsatzleiter[0]).toMatchObject({ name: 'Schicht prüfen', ziel: expect.stringContaining('kasten-2') })
  })
  it('erledigt, gelöscht oder eine andere Art: kein Fall', () => {
    for (const x of [{ panneStatus: 'erledigt' }, { status: 'erledigt' }, { geloescht: true }, { typ: 'wartung' }]) expect(panne(welt({ ereignisse: [P('e6', 'f6', x)] }))).toBeNull()
  })
  it('ohne Schicht bleibt sie beim Fuhrpark; mit Schicht geht sie vor, auch vor einer neueren', () => {
    const f = panne(welt({ ereignisse: [P('e5', 'f5')] })); expect(f.auchBei).toBeUndefined(); expect(f.fristIso).toBeNull(); expect(f.stundenText).toContain('keine Schicht')
    expect(panne(welt({ ereignisse: [P('e5', 'f5', { createdAt: '2026-12-23T08:00:00.000Z' }), P('e6', 'f6')] }))).toMatchObject({ id: 'panne-e6', weitere: '1 weiteres Fahrzeug mit offener Panne' })
  })
  it('Fuhrpark nicht gelesen: das wird gesagt, nie „keine Panne“', () => { expect(() => panne(welt({ FP: null }))).toThrow(/nicht gelesen/) })
  it('der freie Text der Meldung kommt nicht in den Fall', () => { expect(JSON.stringify(panne(welt({ ereignisse: [P('e6', 'f6', { beschreibung: 'Geheim' })] })))).not.toContain('Geheim') })
})
