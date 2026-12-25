// Die aufgehobene Lesung ist alt: der Motor liest, bevor jemand die Stadt öffnet (host/vorlesen.js), mit dem echten Halter.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
vi.mock('../porten.js', () => ({ PORTEN: null }))
import { vorlesen, ALT_MS } from '../vorlesen.js'
import { halterNeu, HALTE_MS } from '../halten.js'

const JETZT = 10_000_000
function welt({ worker = true } = {}) {
  const W = { motoren: [], horcher: [] }, H = halterNeu()
  W.porten = { wer: () => 'konto', wartet: () => H.wartet() || H.laeuft(), halten: (o) => H.nehmen(o),
    antrieb: (o) => { const m = { o, stand: null, wecken: vi.fn(async () => {}), stop: vi.fn() }; W.motoren.push(m); return { wecken: m.wecken, tabellen: async () => ['app_state#x'], stand: () => m.stand, kannWarten: () => worker, stop: m.stop } },
    horcher: (o) => { const h = { o, stop: vi.fn(), zustand: () => ({ netz: 'live' }) }; W.horcher.push(h); return h } }
  W.los = (gelesen) => vorlesen({ profil: 'chefin', gelesen, porten: W.porten, jetzt: JETZT }); W.H = H; return W
}
beforeEach(() => vi.useFakeTimers()); afterEach(() => vi.useRealTimers())

describe('lesen, bevor jemand öffnet', () => {
  it('eine frische Lesung liegt da: nichts startet ; alt oder keine: genau ein Motor, mit seinem Horcher', async () => {
    const W = welt(); expect(await W.los(JETZT - ALT_MS + 1)).toBe(false); expect(W.motoren).toHaveLength(0)
    expect(await W.los(JETZT - ALT_MS)).toBe(true); expect(W.motoren[0].wecken).toHaveBeenCalledTimes(1); expect(W.horcher).toHaveLength(1); expect(W.motoren[0].stop).not.toHaveBeenCalled()
    expect(await W.los(null)).toBe(false); expect(W.motoren).toHaveLength(1)
  })
  it('die Stadt öffnet danach: dieselbe Lesung sofort, kein zweiter Durchgang ; was inzwischen geklingelt hat, wird gelesen', async () => {
    const W = welt(); await W.los(null); const m = W.motoren[0], stand = { gelesen: JETZT, werte: new Map() }; m.stand = stand; m.o.gib(stand); W.horcher[0].o.wecken(new Set(['app_state#x']))
    const N = W.porten.halten({ schluessel: 'konto|chefin', antrieb: W.porten.antrieb, horcher: W.porten.horcher }), gib = vi.fn(), A = N.antrieb({ gib }); expect(A.weiter()).toBe(true); expect(gib).toHaveBeenCalledWith(stand)
    await A.wecken(); expect(W.motoren).toHaveLength(1); expect(m.wecken).toHaveBeenCalledTimes(2); expect(m.wecken.mock.calls[1][0]).toEqual(new Set(['app_state#x']))
  })
  it('niemand öffnet: nach HALTE_MS ist alles still', async () => {
    const W = welt(); await W.los(null); vi.advanceTimersByTime(HALTE_MS); expect(W.motoren[0].stop).toHaveBeenCalledTimes(1); expect(W.horcher[0].stop).toHaveBeenCalled(); expect(vi.getTimerCount()).toBe(0)
  })
  it('kein Worker auf diesem Gerät: der Motor hört gleich wieder auf, der Bildschirm bleibt frei', async () => { const W = welt({ worker: false }); await W.los(null); expect(W.motoren[0].stop).toHaveBeenCalledTimes(1) })
  it('die Stadt ist schon offen, oder kein Konto: nichts', async () => {
    const W = welt(); W.porten.halten({ schluessel: 'konto|chefin', antrieb: W.porten.antrieb, horcher: W.porten.horcher }).antrieb({}); expect(await W.los(null)).toBe(false); expect(W.motoren).toHaveLength(1); const L = welt(); L.porten.wer = () => null; expect(await L.los(null)).toBe(false)
  })
  it('K7: jemand öffnet, während der Motor noch startet: derselbe Motor, ein einziger Durchgang, und die Stadt hört zu', async () => {
    const W = welt(); let da; const T = new Promise((ok) => { da = ok }), alt = W.porten.antrieb; W.porten.antrieb = (o) => ({ ...alt(o), tabellen: () => T })
    const los = W.los(null), m = W.motoren[0]; await Promise.resolve(); expect(W.horcher).toHaveLength(0)
    const erst = { erst: true }, frage = { was: 1 }; m.o.gib(erst); m.o.gibDran(frage)
    const N = W.porten.halten({ schluessel: 'konto|chefin', antrieb: W.porten.antrieb, horcher: W.porten.horcher }), gib = vi.fn(), gibDran = vi.fn(), wecken = vi.fn(), A = N.antrieb({ gib, gibDran })
    expect(A.weiter()).toBe(true); expect(gib).toHaveBeenCalledWith(erst); expect(gibDran).toHaveBeenCalledWith(frage); await A.wecken(); expect(W.motoren).toHaveLength(1); expect(m.wecken).toHaveBeenCalledTimes(1); expect(m.stop).not.toHaveBeenCalled()
    const H = A.tabellen().then((t) => N.horcher({ tabellen: t, wecken, zustand: () => {} })); da(['app_state#x']); await H; expect(await los).toBe(true)
    expect(W.horcher).toHaveLength(1); W.horcher[0].o.wecken(new Set(['app_state#x'])); expect(wecken).toHaveBeenCalledTimes(1); expect(W.H.laeuft()).toBe(true); expect(m.stop).not.toHaveBeenCalled()
  })
  it('K7: ein anderes Konto übernimmt nichts, auch nicht im Anlauf', async () => {
    const W = welt(), alt = W.porten.antrieb; W.porten.antrieb = (o) => ({ ...alt(o), tabellen: () => new Promise(() => {}) }); W.los(null); await Promise.resolve()
    const A = W.porten.halten({ schluessel: 'anderes|chefin', antrieb: W.porten.antrieb, horcher: W.porten.horcher }).antrieb({}); expect(W.motoren).toHaveLength(2); expect(W.motoren[0].stop).toHaveBeenCalledTimes(1); expect(A.weiter()).toBe(false)
  })
})
