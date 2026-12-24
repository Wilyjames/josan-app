// SRV2-SCHNELL (24.12.2026) — Katalog und Autonomie reisen nur einmal : arbeiter/buendel.js mit lib/geraetTeile1224.js, ein erfundener Server.
import { createHash } from 'node:crypto'
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { buendelNeu, ausTeilen, BUENDEL_RUF, TEILE_RUF } from '../arbeiter/buendel.js'
import { geraetTeile, teileLaden, teileMerken, teileGeneration, _teileLager } from '../../../../lib/geraetTeile1224.js'
import { kopfBasisVergessen } from '../../../../lib/dokument/kopfBasisGeraet.js'

const md5 = (t) => createHash('md5').update(t).digest('hex'), B = 'https://x.supabase.co/rest/v1/'
const lager = () => { const m = new Map(); return { m, lesen: async (k) => structuredClone(m.get(k)), schreiben: async (k, w) => { m.set(k, structuredClone(w)) }, leeren: async () => m.clear() } }
const welt = () => ({ zwilling_katalog_lesen: { tag: '2026-12-24', zeilen: Array.from({ length: 450 }, (_x, i) => ({ id: 'z' + i, d: 'ü "' + i })), verlauf: [{ grund: 'g' }] }, zwilling_soll_lesen: { a: 1 }, zwilling_autonomie_lesen: { zeilen: Array.from({ length: 250 }, (_x, i) => ({ id: i })), darf_autonomie: true } })
function server(W, { teile = true, weg = false } = {}) {
  const rufe = []
  return { rufe, async hole(u, o) {
    const f = u.slice(u.lastIndexOf('/') + 1), b = JSON.parse(o.body || '{}'), json = (x, s = 200) => { const t = JSON.stringify(x); rufe.push({ f, b, n: t.length }); return new Response(t, { status: s }) }
    if (f === TEILE_RUF && !teile) return json({ code: 'PGRST202' }, 404); if (![TEILE_RUF, BUENDEL_RUF].includes(f)) return json(W[f]); if (weg) return json({}, 500)
    return json(b.p_rufe.map((r) => {
      const d = W[r.f]; if (!r.h || f === BUENDEL_RUF) return { ok: true, d }; const t = []
      for (const [k, w] of Object.entries(d)) if (Array.isArray(w) && w.length > 200) for (let i = 0; i < w.length; i += 100) { const s = w.slice(i, i + 100), h = md5(JSON.stringify(s)); t.push(r.h.includes(h) ? { k, n: i / 100, h } : { k, n: i / 100, h, w: s }) } else t.push({ k, w })
      return { ok: true, t }
    }))
  } }
}
const frage = (N, namen) => Promise.all(namen.map(async (f) => (await N.fetch(B + 'rpc/' + f, { method: 'POST', body: '{}' })).json())), ruhe = () => new Promise((r) => setTimeout(r, 20))
const ALLE = ['zwilling_katalog_lesen', 'zwilling_soll_lesen', 'zwilling_autonomie_lesen'], soll = (W) => ALLE.map((f) => W[f])
let L; beforeEach(() => { L = lager(); _teileLager(L) }); afterEach(() => _teileLager(undefined))

describe('was das Gerät schon hat, reist nicht noch einmal', () => {
  it('erst alles, dann nur das Kleine ; eine geänderte Zeile bringt nur ihr Stück ; immer die Antwort des Servers', async () => {
    const W = welt(), S = server(W), neu = () => buendelNeu({ hole: S.hole, geraet: geraetTeile(() => 'k1') })
    expect(await frage(neu(), ALLE)).toEqual(soll(W)); await ruhe(); expect(await frage(neu(), ALLE)).toEqual(soll(W)); expect(S.rufe).toHaveLength(2); expect(S.rufe[1].n).toBeLessThan(S.rufe[0].n / 8)
    W.zwilling_katalog_lesen.zeilen[205].d = 'anders'; W.zwilling_katalog_lesen.tag = '2026-12-25'; await ruhe(); expect(await frage(neu(), ALLE)).toEqual(soll(W)); expect(S.rufe[2].n).toBeLessThan(S.rufe[0].n / 2)
    W.zwilling_katalog_lesen.zeilen.splice(3, 260); await ruhe(); expect(await frage(neu(), ALLE)).toEqual(soll(W)); await ruhe(); expect(await frage(neu(), ALLE)).toEqual(soll(W))
  })
  it('abgelegt wird nur die große Liste : kein Grund, kein Profil, kein Tag', async () => {
    const S = server(welt()); await frage(buendelNeu({ hole: S.hole, geraet: geraetTeile(() => 'k1') }), ALLE); await ruhe()
    expect([...L.m.keys()].sort()).toEqual(['zwilling_autonomie_lesen', 'zwilling_katalog_lesen']); const t = JSON.stringify([...L.m.values()]); expect(t).toContain('z449'); expect(t).not.toMatch(/grund|2026-12-24|darf_autonomie/)
  })
  it('die Funktion ist noch nicht da : das Paket von bisher, und sie wird nicht wieder gefragt', async () => {
    const W = welt(), S = server(W, { teile: false }), N = buendelNeu({ hole: S.hole, geraet: geraetTeile(() => 'k1') }); expect(await frage(N, ALLE)).toEqual(soll(W)); expect(await frage(N, ALLE)).toEqual(soll(W))
    expect(S.rufe.map((r) => r.f)).toEqual([TEILE_RUF, BUENDEL_RUF, BUENDEL_RUF]); expect(L.m.size).toBe(0); expect(N.ohne()).toBe(false)
  })
  it('kein Konto, kein Gerät, ein Paket ohne die beiden : wie bisher ; ein Lager, das hängt, hält nichts auf ; ein Ausfall : jede fragt selbst', async () => {
    const W = welt(); for (const geraet of [null, geraetTeile(() => null)]) { const S = server(W); expect(await frage(buendelNeu({ hole: S.hole, geraet }), ALLE)).toEqual(soll(W)); expect(S.rufe.map((r) => r.f)).toEqual([BUENDEL_RUF]) }
    const S = server(W); await frage(buendelNeu({ hole: S.hole, geraet: geraetTeile(() => 'k1') }), ['zwilling_soll_lesen', 'zwilling_soll_lesen']); expect(S.rufe[0].f).toBe(BUENDEL_RUF)
    _teileLager({ lesen: () => new Promise(() => {}), schreiben: async () => {}, leeren: async () => {} }); const H = server(W); expect(await frage(buendelNeu({ hole: H.hole, geraet: geraetTeile(() => 'k1') }), ALLE)).toEqual(soll(W)); expect(H.rufe[0].b.p_rufe[0].h).toEqual([])
    const X = server(W, { weg: true }); expect(await frage(buendelNeu({ hole: X.hole, geraet: geraetTeile(() => 'k1') }), ALLE)).toEqual(soll(W)); expect(X.rufe).toHaveLength(4)
  })
  it('ein anderes Konto bekommt nichts und räumt auf ; nach dem Abmelden wird nichts mehr abgelegt', async () => {
    await teileMerken('k1', 'f', new Map([['h', '[1]']])); expect((await teileLaden('k1', 'f')).get('h')).toBe('[1]'); expect((await teileLaden('k2', 'f')).size).toBe(0); expect(L.m.size).toBe(0)
    await teileMerken('k1', 'f', new Map([['h', '[1]']]), teileGeneration(), Date.now() - 15 * 86400000); expect((await teileLaden('k1', 'f')).size).toBe(0)
    const g = teileGeneration(); await teileMerken('k1', 'f', new Map([['h', '[1]']])); await kopfBasisVergessen(); await ruhe(); expect(L.m.size).toBe(0); expect(await teileMerken('k1', 'f', new Map([['h', '[1]']]), g)).toBe(false); expect(L.m.size).toBe(0)
  })
  it('ein Stück, das niemand hat, wird nicht erfunden', () => { expect(ausTeilen([{ k: 'zeilen', n: 0, h: 'x' }])).toBe(null) })
})
