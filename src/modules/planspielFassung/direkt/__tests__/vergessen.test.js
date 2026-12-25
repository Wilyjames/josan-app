import { describe, it, expect, beforeEach } from 'vitest'
import { sitzungVergessen, NEUTRAL } from '../vergessen.js'
import { laufen } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { wirtschaftGemerkt, _wirtschaftVergessen } from '../../../planspiel1215/host/wirtschaftLesen1222.js'
import { preiseGemerkt, _preiseVergessen } from '../../../planspiel1215/host/plan1222/wirtschaft/preise.js'
import { queryClient } from '../../../../data/queryClient.js'
import { lohnkostenLaden } from '../../../statistik/lohnkosten.js'
beforeEach(() => { _wirtschaftVergessen(); _preiseVergessen() })
describe('planspielFassung · direkt · was die App für die Sitzung behält', () => {
  it('ein Lauf liest die Wirtschaft und die Preise neu, einmal je Lauf; ohne Bezug bleiben sie', async () => {
    let stand = 1, w = 0, p = 0; const lesen = async () => { w++; return { bild: stand } }, preise = async () => { p++; return stand }
    const teil = { name: 'geld', braucht: [], liefert: ['GELD'], tabellen: ['app_state'], rechne: async (K) => ({ GELD: [(await wirtschaftGemerkt({ heute: K.heute, lesen })).bild, (await wirtschaftGemerkt({ heute: K.heute, lesen })).bild, await preiseGemerkt({ lesen: preise })].join() }) }
    const sb = { rest: {} }, K = kontextNeu({ sb }), geh = (tabellen) => laufen(K, [teil], tabellen ? { tabellen } : {})
    await geh(); expect([K.GELD, w, p]).toEqual(['1,1,1', 1, 1]); stand = 2
    await geh(['app_state#state:msgs']); expect([K.GELD, w, p]).toEqual(['1,1,1', 1, 1])
    await geh(['app_state#state:msgs', 'app_state#state:rechnreg']); expect([K.GELD, w, p]).toEqual(['2,2,2', 2, 2])
  })
  it('die Abfragen der Quellen gelten danach als alt, keine wird deshalb sofort neu geholt', async () => {
    let n = 0; const f = { queryKey: ['fuhrpark', 'uebersicht'], queryFn: async () => ++n }; await queryClient.fetchQuery(f); expect(await queryClient.fetchQuery(f)).toBe(1)
    expect(await sitzungVergessen()).toEqual(['wirtschaft', 'preise', 'belege', 'abfragen']); expect(n).toBe(1); expect(await queryClient.fetchQuery(f)).toBe(2); queryClient.removeQueries({ queryKey: ['fuhrpark'] })
  })
  it('im Zweifel wird vergessen: ein ganzer Lauf, eine ganze Tabelle, ein unbekannter Schlüssel; ein fehlendes Modul hält nichts auf', async () => {
    const l = { a: () => {}, b: () => { throw new Error('fehlt') } }; for (const g of [null, ['app_state'], ['app_state#state:neu'], ['plan_wochen']]) expect(await sitzungVergessen(g, l)).toEqual(['a'])
    for (const x of NEUTRAL) expect(await sitzungVergessen([x], l)).toEqual([])
  })
})
describe('eine geänderte Einstellung (REGLER-100 n° 2)', () => {
  it('der Motor liest Fristen, Ziele und Stufen neu, und nur dann ; scheitert das, läuft er weiter', async () => {
    let n = 0; const neu = async () => { n++ }, l = {}
    for (const t of ['zwilling_frist', 'zwilling_profilziel_soll', 'zwilling_autonomie', 'zwilling_schutz_regler', 'netz_motor_stufen']) await sitzungVergessen([t], l, neu)
    expect(n).toBe(5); await sitzungVergessen(['zwilling_fakten', 'app_state#state:ln'], l, neu); await sitzungVergessen(null, l, neu); expect(n).toBe(5)
    expect(await sitzungVergessen(['zwilling_frist'], { a: () => {} }, async () => { throw new Error('Netz weg') })).toEqual(['a'])
  })
})
describe('Lohnkosten je Monat vom Server', () => {
  it('alle Monate gehen zugleich hinaus; gleiche Werte, gleicher Fehler', async () => {
    let offen = 0, meist = 0; const rpc = async (_n, a) => { meist = Math.max(meist, ++offen); await new Promise((r) => setTimeout(r, 5)); offen--; return a.p_monat === '2026-09' ? { data: [] } : { data: [{ baustelle: 'Nord (erfunden)', summe_ct: Number(a.p_monat.slice(5)) }] } }
    const r = await lohnkostenLaden(['2026-07', '2026-08', '2026-09', 'quatsch'], { an: true, rpc }); expect(meist).toBe(3); expect(r['2026-07']).toEqual({ 'Nord (erfunden)': 7 }); expect(r['2026-08']).toEqual({ 'Nord (erfunden)': 8 }); expect('2026-09' in r).toBe(false)
    await expect(lohnkostenLaden(['2026-07', '2026-08'], { an: true, rpc: async () => ({ error: { message: 'verweigert' } }) })).rejects.toThrow('lohnkosten_je_baustelle: verweigert')
  })
})
