// C2-PLAN-BILD · 23.12.2026 — Planspiel zu und wieder auf: derselbe Motor, nichts zweimal gelesen, nichts vergessen, nach Abmeldung nichts übrig.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { halterNeu, HALTE_MS } from '../halten.js'
import { buehneNeu, sitzungVergessen } from '../buehne.js'
import { ALLES } from '../horchen.js'
import { START_BRAUCHT, STUECKE } from '../protokoll.js'
import { WIRD } from '../../direkt/oeffnen.js'

beforeEach(() => { vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] }); sitzungVergessen() })
afterEach(() => vi.useRealTimers())
const ruhe = async () => { for (let i = 0; i < 40; i++) await Promise.resolve() }
const voll = (x) => new Map([...START_BRAUCHT, ...STUECKE.map((k) => 'Z_' + k)].map((n) => [n, { n }]).concat([['D1', { x }]]))

function welt({ warten = true } = {}) {
  const H = halterNeu(), motoren = []
  const antrieb = (o) => { const m = { o, stand: null, wecken: vi.fn(async () => {}), stop: vi.fn(), hStop: vi.fn() }; motoren.push(m); return { wecken: m.wecken, tabellen: async () => ['schichten'], stand: () => m.stand, stop: m.stop, kannWarten: () => warten } }
  const horcher = (o) => { const m = motoren.at(-1); m.klingel = (...t) => o.wecken(new Set(t)); return { zustand: () => ({ netz: 'live' }), stop: m.hStop } }
  const pass = (m, x, um, ng = []) => { m.o.arbeitet(true); m.stand = { gelesen: um, werte: voll(x), nichtGelesen: ng, lesung: null }; m.o.gib(m.stand); m.o.arbeitet(false) }
  const auf = async (wer = 'k1', profil = 'chefin') => {
    const M = H.nehmen({ schluessel: wer && `${wer}|${profil}`, antrieb, horcher }), S = { post: [] }, f = { PSBUEHNE: {}, postMessage: (d) => S.post.push(d) }
    S.B = buehneNeu({ antrieb: M.antrieb, horcher: M.horcher, letzte: null, ursprung: 'https://a.de', wer, ich: { k: 'gf', darf: ['gf'] }, zeige: (b) => { S.bild = b } }); S.B.rahmenSetzen({ contentWindow: f })
    const von = (art) => S.B.nachricht({ origin: 'https://a.de', source: f, data: { von: 'josan-planspiel', art, fragt: 1 } }); await S.B.los(); await ruhe(); S.zeigen = async () => { von('bereit'); von('gezeigt'); await ruhe() }; S.staende = () => S.post.filter((d) => d.art === 'stand'); return S
  }
  return { H, motoren, pass, auf }
}

describe('der Motor wartet', () => {
  it('zu und wieder auf: kein zweiter Motor, nichts neu gelesen, die Stadt steht sofort mit dem letzten Stand', async () => {
    const W = welt(), a = await W.auf(); await a.zeigen(); const m = W.motoren[0]; expect(m.wecken).toHaveBeenCalledTimes(1); W.pass(m, 1, 5000); a.B.stop(); expect(m.stop).not.toHaveBeenCalled(); expect(W.H.wartet()).toBe(true)
    const b = await W.auf(); await b.zeigen(); expect(W.motoren).toHaveLength(1); expect(m.wecken).toHaveBeenCalledTimes(1); expect(b.staende()).toHaveLength(1); expect(b.staende()[0]).toMatchObject({ quelle: 'direkt', d1: '{"x":1}' }); b.B.stop()
  })
  it('was inzwischen geklingelt hat, wird beim Zurückkommen gelesen, und nur das ; vorher beginnt kein Durchgang', async () => {
    const W = welt(), a = await W.auf(); await a.zeigen(); const m = W.motoren[0]; W.pass(m, 1, 5000); a.B.stop(); m.klingel('schichten'); m.klingel('uhr'); expect(m.wecken).toHaveBeenCalledTimes(1)
    const b = await W.auf(); await b.zeigen(); expect(m.wecken).toHaveBeenCalledTimes(2); expect([...m.wecken.mock.calls[1][0]].sort()).toEqual(['schichten', 'uhr']); m.klingel('x'); await ruhe(); expect([...m.wecken.mock.calls[2][0]]).toEqual(['x'])
    b.B.stop(); m.klingel('a'); m.klingel(ALLES); const c = await W.auf(); await c.zeigen(); expect([...m.wecken.mock.calls[3][0]]).toEqual([ALLES]); c.B.stop()
  })
  it('mitten im Lesen verlassen: der Durchgang endet allein, sein Stand ist beim Zurückkommen da', async () => {
    const W = welt(), a = await W.auf(); const m = W.motoren[0]; m.o.arbeitet(true); a.B.stop(); W.pass(m, 7, 9000); const b = await W.auf(); await b.zeigen()
    expect(b.staende()[0]).toMatchObject({ quelle: 'direkt', d1: '{"x":7}' }); expect(m.wecken).toHaveBeenCalledTimes(1); b.B.stop()
  })
  it('zurück, während noch gelesen wird: der erste Schritt wird wieder gezeigt, der Rest bleibt „wird gelesen“', async () => {
    const W = welt(), a = await W.auf(); const m = W.motoren[0]; m.o.arbeitet(true); m.o.gib({ erst: true, gelesen: 4000, werte: voll(3), nichtGelesen: [{ was: 'Fälle', grund: WIRD }], lesung: null }); a.B.stop()
    const b = await W.auf(); await b.zeigen(); expect(b.staende()[0]).toMatchObject({ d1: '{"x":3}', nichtGelesen: [{ was: 'Fälle', grund: WIRD }] }); expect(b.post.filter((d) => d.art === 'puls').at(-1).laeuft).toBe(true); W.pass(m, 4, 6000); expect(b.staende().at(-1)).toMatchObject({ d1: '{"x":4}', nichtGelesen: [] }); expect(W.motoren).toHaveLength(1); b.B.stop()
  })
  it('zehnmal schnell auf und zu: ein Motor, ein „alles lesen“', async () => {
    const W = welt(); for (let i = 0; i < 10; i++) { const a = await W.auf(); await a.zeigen(); a.B.stop() } expect(W.motoren).toHaveLength(1); expect(W.motoren[0].wecken).toHaveBeenCalledTimes(1)
  })
  it('nach der Frist, nach der Abmeldung, bei anderem Profil oder Konto: angehalten, samt Horchen', async () => {
    const W = welt(); let a = await W.auf(); await a.zeigen(); a.B.stop(); vi.advanceTimersByTime(HALTE_MS - 1); expect(W.motoren[0].stop).not.toHaveBeenCalled(); vi.advanceTimersByTime(1); expect(W.motoren[0].stop).toHaveBeenCalledTimes(1); expect(W.motoren[0].hStop).toHaveBeenCalledTimes(1); expect(vi.getTimerCount()).toBe(0)
    a = await W.auf(); a.B.stop(); W.H.weg(); expect(W.motoren[1].stop).toHaveBeenCalledTimes(1); expect(W.H.wartet()).toBe(false)
    a = await W.auf(); a.B.stop(); a = await W.auf('k1', 'master'); expect(W.motoren[2].stop).toHaveBeenCalledTimes(1); a.B.stop(); a = await W.auf('k2', 'master'); expect(W.motoren[3].stop).toHaveBeenCalledTimes(1); expect(W.motoren).toHaveLength(5)
    a.B.stop(); a = await W.auf(null); a.B.stop(); expect(W.motoren.every((m) => m.stop.mock.calls.length === 1)).toBe(true)
  })
  it('ein Motor im Faden des Bildschirms wartet nicht', async () => { const W = welt({ warten: false }), a = await W.auf(); a.B.stop(); expect(W.motoren[0].stop).toHaveBeenCalledTimes(1); expect(W.H.wartet()).toBe(false) })
})
