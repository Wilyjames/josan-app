// SRV2 24.12.2026 — josan:stadt_bereit_1224 : Josan nimmt die Lesung des Motors, der schon da ist. Alles erfunden.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { halterNeu, HALTE_MS, MIT_MS } from '../../host/halten.js'
import { ALLES } from '../../host/horchen.js'
import { WIRD, GRUND_NEU } from '../../direkt/oeffnen.js'
import { stadtBereitAn, AUFFRISCHEN_MS } from '../bereit.js'

beforeEach(() => vi.useFakeTimers()); afterEach(() => vi.useRealTimers())
const K = 'k1|chefin', P = (x) => ({ gelesen: 5000, werte: new Map([['D1', {}]]), nichtGelesen: [], ...x })
function welt({ netz = 'live' } = {}) {
  const H = halterNeu(), W = { H, netz, motoren: [] }
  const antrieb = (o) => { const m = { o, stand: null, wecken: vi.fn(async () => {}), stop: vi.fn() }; W.motoren.push(m); return { wecken: m.wecken, tabellen: async () => [], stand: () => m.stand, kannWarten: () => true, stop: m.stop } }
  const horcher = (o) => { W.klingel = (...t) => o.wecken(new Set(t)); return { zustand: () => ({ netz: W.netz }), stop() {} } }
  W.auf = async (schluessel = K) => { const ziel = { gib: vi.fn(), arbeitet: vi.fn() }, M = H.nehmen({ schluessel, antrieb, horcher }), A = M.antrieb(ziel); await A.wecken(); M.horcher({ tabellen: [], wecken: (s) => A.wecken(s), zustand: () => {} }); return { A, ziel, m: W.motoren.at(-1) } }
  W.pass = (m, p = P()) => { m.o.arbeitet(true); if (!p.erst) m.stand = p; m.o.gib(p); m.o.arbeitet(false); return p }
  W.frag = (schluessel = K) => { const a = { da: false }; W.H.mitlesen({ schluessel }).then((p) => { a.da = true; a.p = p }); return a }
  return W
}
const ruhe = () => vi.advanceTimersByTimeAsync(0)

describe('der Schlüssel', () => {
  it('nur genau an ; ein Fehler der Karte: aus', () => { expect(stadtBereitAn(() => true)).toBe(true); expect(stadtBereitAn(() => 'an')).toBe(false); expect(stadtBereitAn(() => { throw new Error('x') })).toBe(false); expect(AUFFRISCHEN_MS).toBeGreaterThan(HALTE_MS) })
})
describe('mitlesen', () => {
  it('der Motor wartet, nichts hat geklingelt: sein Stand sofort, kein neuer Durchgang', async () => {
    const W = welt(), { A, m } = await W.auf(), p = W.pass(m); A.stop(); const a = W.frag(); await ruhe(); expect(a.p).toBe(p); expect(m.wecken).toHaveBeenCalledTimes(1); expect(W.motoren).toHaveLength(1)
  })
  it('die Stadt ist offen: Josan bekommt denselben Stand, und niemand nimmt ihr den Motor', async () => {
    const W = welt(), { ziel, m } = await W.auf(), p = W.pass(m), a = W.frag(); await ruhe(); expect(a.p).toBe(p); expect(m.stop).not.toHaveBeenCalled(); expect(W.H.laeuft()).toBe(true); W.pass(m); expect(ziel.gib).toHaveBeenCalledTimes(2)
  })
  it('inzwischen hat es geklingelt: nur das wird gelesen, der alte Stand gilt nicht mehr', async () => {
    const W = welt(), { A, m } = await W.auf(); W.pass(m); A.stop(); W.klingel('schichten'); const a = W.frag(); await ruhe(); expect(a.da).toBe(false); expect([...m.wecken.mock.calls[1][0]]).toEqual(['schichten'])
    const neu = W.pass(m, P({ gelesen: 9000 })); await ruhe(); expect(a.p).toBe(neu); const b = W.frag(); await ruhe(); expect(b.p).toBe(neu); expect(m.wecken).toHaveBeenCalledTimes(2)
    A.stop(); W.klingel('a', ALLES); W.frag(); expect([...m.wecken.mock.calls[2][0]]).toEqual([ALLES])
  })
  it('er liest gerade zum ersten Mal: Josan wartet auf den ganzen Durchgang, nicht auf eine Hälfte', async () => {
    const W = welt(), { m } = await W.auf(); m.o.arbeitet(true); const a = W.frag()
    for (const x of [{ erst: true }, { halb: true }, { weg: true }, { gelesen: null }, { nichtGelesen: [{ was: 'x', grund: WIRD }] }, { nichtGelesen: [{ was: 'x', grund: GRUND_NEU }] }]) m.o.gib(P(x)); await ruhe(); expect(a.da).toBe(false)
    const p = P({ nichtGelesen: [{ was: 'Lohn', grund: 'für dein Profil nicht sichtbar' }] }); m.o.gib(p); await ruhe(); expect(a.p).toBe(p)
  })
  it('zu lange, abgemeldet, oder gar kein Motor: null, Josan liest selbst', async () => {
    const W = welt(); let a = W.frag(); await ruhe(); expect(a.p).toBe(null); const { m } = await W.auf(); m.o.arbeitet(true)
    a = W.frag(); await vi.advanceTimersByTimeAsync(MIT_MS - 1); expect(a.da).toBe(false); await vi.advanceTimersByTimeAsync(1); expect(a.p).toBe(null); a = W.frag(); W.H.weg(); await ruhe(); expect(a.p).toBe(null)
  })
  it('ein anderes Konto, oder die Klingel ist nicht verbunden: null, und der Motor bleibt, wie er ist', async () => {
    const W = welt(), { m } = await W.auf(); W.pass(m); let a = W.frag('k2|chefin'); await ruhe(); expect(a.p).toBe(null); a = W.frag('k1|qm'); await ruhe(); expect(a.p).toBe(null); W.netz = 'unterbrochen'; a = W.frag(); await ruhe(); expect(a.p).toBe(null); expect(m.stop).not.toHaveBeenCalled(); expect(m.wecken).toHaveBeenCalledTimes(1)
  })
})
