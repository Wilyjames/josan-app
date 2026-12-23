import { describe, expect, it } from 'vitest'
import { faelleWelt } from './_faelleWelt.js'
import { teil } from '../teile/faelle_werkzeug.js'
import { kontextNeu } from '../kontext.js'
const K = (w, sb = w.sb) => { const k = kontextNeu({ sb, jetzt: w.jetzt }); for (const [n, v] of Object.entries(w.werte)) k.werte.set(n, v); return k }
describe('faelle_werkzeug', () => {
  it('liefert genau, was es verspricht; die Woche folgt dem Tag, auch über den Jahreswechsel', async () => {
    for (const [tag, wk] of [['2026-12-23', '21.12-27.12.26'], ['2026-12-31', '28.12-03.01.27'], ['2027-03-29', '29.03-04.04.27']]) { const w = faelleWelt(tag), r = await teil.rechne(K(w)); expect(Object.keys(r).sort()).toEqual([...teil.liefert].sort()); expect(r.WK).toBe(wk); expect(r.FW.bauId(wk + '|4|2')).toBe('schicht:4-2'); expect(r.FW.bauId('01.01-07.01.26|4|2')).toBe(null) }
  })
  it('eine verweigerte oder leere Antwort ist „nicht gelesen“, nie eine leere Liste', async () => {
    const w = faelleWelt('2026-12-23')
    await expect(teil.rechne(K(w, { rpc: async () => ({ data: null, error: { message: 'permission denied' } }) }))).rejects.toThrow(/planspiel_fassung_fakten/)
    await expect(teil.rechne(K(w, { rpc: async () => ({ data: null, error: null }) }))).rejects.toThrow(/nicht gelesen/)
  })
  it('ein Fehler im Rechenkern und ein abgelehntes Ereignis nennen den Grund', async () => {
    const w = faelleWelt('2026-12-23'); w.werte.SK = { rechnen: () => { throw new Error('kaputt') } }
    const { FW } = await teil.rechne(K(w)); expect(FW.ohneO(FW.kernR([]))).toEqual({ text: 'nicht gelesen', gruende: ['kaputt'] }); expect(FW.FEHLER).toHaveLength(1)
    expect(FW.ohneO({ gelesen: true, optionen: [], abgelehnt: [{ grund: 'Der Fuhrpark ist nicht gelesen.' }] })).toEqual({ text: 'Kein Vorschlag', gruende: ['Der Fuhrpark ist nicht gelesen.'] })
  })
  it('Meldungen und Zeiten: Zahl aus der Antwort, Uhrzeit als ISO, nach der Zeit geordnet', async () => {
    const w = faelleWelt('2026-12-23'), { FW, FAKT } = await teil.rechne(K(w)), e = FW.zusageEreignisse()
    expect(FAKT[0].erste_am).toBe('2026-12-19T08:00:00.000Z'); expect(e.map((x) => x.t)).toEqual([...e.map((x) => x.t)].sort()); expect(e.some((x) => /3 Meldungen in 30 Tagen/.test(x.text))).toBe(true); expect(FW.meldung('gibt_es_nicht', 'x')).toEqual([])
  })
})
