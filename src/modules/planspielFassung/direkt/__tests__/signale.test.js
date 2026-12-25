import { describe, it, expect } from 'vitest'
import * as SP from '../../../signale1216/signalPlan.js'
import { teil, signaleBauen, plus, REGEL_URSACHE } from '../teile/signale.js'
import { URSACHEN } from '../../../../lib/zwilling/loesen/vertrag.js'
import { kontextNeu } from '../kontext.js'
const JETZT = Date.UTC(2026, 11, 23, 9)
const lauf = async (antwort) => (await teil.rechne(kontextNeu({ jetzt: JETZT, sb: { rpc: async () => antwort } }))).SIGNALE
const Z = { faelle: { schicht_offen: { gesamt: false, anzahl: 3 }, beleg_fehlt: { gesamt: true, anzahl: null }, frist_droht: { gesamt: false, anzahl: 2 } }, meldungen: { kraftstoff_anfrage: { n: 4, letzte: '2026-12-22T10:00:00.5+00:00' } } }
describe('planspielFassung · direkt · signale', () => {
  it('hinter jedem Signal mit einer Regel steht die Ursache der Stadt, die seine Knöpfe trägt', async () => {
    expect(Object.values(REGEL_URSACHE).filter((u) => !Object.hasOwn(URSACHEN, u))).toEqual([]); expect(Object.keys(REGEL_URSACHE).filter((r) => !SP.neuVon('regel:' + r))).toEqual([])
    const s = await lauf({ data: Z, error: null }); expect(s.signale.find((x) => x.regeln.includes('beleg_fehlt')).ursache).toBe('beleg'); expect(s.signale.every((x) => typeof x.ursache === 'string')).toBe(true)
  })
  it('nicht gelesen ist nirgends 0: jede Zahl ist null, der Grund steht da, die Liste bleibt', async () => {
    for (const a of [{ data: null, error: { code: 'PGRST202' } }, { data: null, error: null }, { data: null, error: { message: 'Failed to fetch' } }]) {
      const s = await lauf(a); expect(s.anzahl).toBe(SP.SIGNALE.length); expect(s.offenGesamt).toBeNull(); expect(s.signale.every((x) => x.offen === null && x.letzte30 === null && x.name)).toBe(true); expect(s.nichtGelesen).toMatch(/^nicht gelesen/); expect(Object.values(s.jeOrt).every((o) => o.offen === null)).toBe(true)
    }
    expect((await lauf({ data: null, error: { code: '42501' } })).nichtGelesen).toBe('für dein Profil nicht sichtbar')
  })
  it('gelesen: Zahlen je Signal, eine echte 0 bleibt 0, eine Sammelmeldung ohne Zahl ist null', async () => {
    const s = await lauf({ data: Z, error: null }), von = (r) => s.signale.find((x) => x.regeln.includes(r)), offen = SP.neuVon('regel:schicht_offen')
    if (offen) expect(von('schicht_offen').offen).toBe(3); else expect(s.ohneSignal.find((x) => x.regel === 'schicht_offen').offen).toBe(3)
    expect((von('beleg_fehlt') || s.ohneSignal.find((x) => x.regel === 'beleg_fehlt')).offen).toBeNull()
    expect(s.signale.find((x) => x.typ === SP.neuVon('glocke:kraftstoff_anfrage').typ)).toMatchObject({ letzte30: 4, zuletzt: '2026-12-22T10:00:00.500Z' }); expect(s.signale.some((x) => x.offen === 0)).toBe(true); expect(s.nichtGelesen).toBeUndefined()
  })
  it('Tag, Woche und Stand kommen aus der Lesung', async () => { expect(await lauf({ data: Z, error: null })).toMatchObject({ heute: '2026-12-23', kw: 'KW 52', stand: '2026-12-23T09:00:00.000Z' }); expect(plus(null, 0)).toBeNull(); expect(typeof signaleBauen).toBe('function') })
})
