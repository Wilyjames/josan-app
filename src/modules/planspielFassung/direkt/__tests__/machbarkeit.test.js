// Teil `machbarkeit` (m3.js).
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { teil } from '../teile/machbarkeit.js'
import { teilFehler } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { appStandMelden, _appStandLeeren } from '../../../v2/anschluss/appStand.js'
import { voll } from '../../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js'
const K = (jetzt) => { const k = kontextNeu({ jetzt }); k.werte.set('AS', {}); return k }, leeren = () => _appStandLeeren()
describe('planspielFassung · direkt · machbarkeit', () => {
  beforeAll(leeren); afterAll(leeren)
  it('Form des Vertrags', () => expect(teilFehler(teil)).toEqual([]))
  it('ohne Plan scheitert der Teil laut', async () => { await expect(teil.rechne(K(Date.UTC(2026, 11, 21, 9)))).rejects.toThrow('Wochenplan nicht gelesen') })
  it('die Woche der Lesung wird geprüft; eine Woche ohne Plan ist eine Antwort, keine Panne', async () => {
    appStandMelden(voll(), { an: () => true })
    const r = await teil.rechne(K(Date.UTC(2026, 11, 21, 9))); expect(Object.keys(r).sort()).toEqual([...teil.liefert].sort())
    expect(r.MACH.fuer('2026-12-21').stand).toBe('ok'); expect(typeof r.KRI.kriseRechnen).toBe('function'); expect(typeof r.PR.prognoseJeGare).toBe('function'); expect(Object.keys(r.SZ.SZENARIEN)).toHaveLength(16)
    expect((await teil.rechne(K(Date.UTC(2027, 1, 1, 9)))).MACH.fuer('2027-02-01').stand).toBe('keineWoche')
  })
})
