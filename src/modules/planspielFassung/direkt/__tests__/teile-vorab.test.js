// SRV2-SCHNELL (24.12.2026) — in Ruhe geholt, beim ersten Öffnen schon da. Erfundener Server, echter Client.
import { createHash } from 'node:crypto'
import { it, expect, beforeEach, afterEach } from 'vitest'
import { createClient } from '@supabase/supabase-js'
import { teileVorab, _vergessen, WER, WIEDER_MS } from '../arbeiter/teileVorab.js'
import { buendelNeu, TEILE_RUF } from '../arbeiter/buendel.js'
import { WER_FRAGT } from '../arbeiter/klient.js'
import { geraetTeile, teileVergessen, _teileLager } from '../../../../lib/geraetTeile1224.js'

const md5 = (t) => createHash('md5').update(t).digest('hex'), zeilen = Array.from({ length: 300 }, (_x, i) => ({ id: 'z' + i }))
let m, rufe, status, verz
const hole = async (u, o) => {
  await new Promise((r) => setTimeout(r, verz)); rufe.push({ f: String(u).split('/').pop(), wer: new Headers(o.headers).get('x-client-info'), n: 0 }); if (status !== 200) return new Response('{"code":"PGRST202"}', { status })
  const t = JSON.stringify(JSON.parse(o.body).p_rufe.map((r) => ({ ok: true, t: [{ k: 'ich', w: 'x' }, ...[0, 1, 2].map((n) => { const w = zeilen.slice(n * 100, n * 100 + 100), h = md5(JSON.stringify(w)); return r.h.includes(h) ? { k: 'zeilen', n, h } : { k: 'zeilen', n, h, w } })] })))
  rufe.at(-1).n = t.length; return new Response(t, { status: 200, headers: { 'content-type': 'application/json' } })
}
const sb = () => createClient('https://x.supabase.co', 'k', { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: hole } })
beforeEach(() => { m = new Map(); rufe = []; status = 200; verz = 0; _vergessen(); _teileLager({ lesen: async (k) => m.get(k), schreiben: async (k, w) => { m.set(k, w) }, leeren: async () => m.clear() }) }); afterEach(() => _teileLager(undefined))

it('nach der Ruhe öffnet der Worker zum ersten Mal, und die Listen reisen nicht', async () => {
  expect(WER).toBe(WER_FRAGT); expect(await teileVorab({ sb: sb(), konto: 'k1' })).toBe(6); expect(rufe[0]).toMatchObject({ f: TEILE_RUF, wer: WER })
  const N = buendelNeu({ hole, geraet: geraetTeile(() => 'k1') }), a = await Promise.all(['zwilling_katalog_lesen', 'zwilling_autonomie_lesen'].map(async (f) => (await N.fetch('https://x.supabase.co/rest/v1/rpc/' + f, { method: 'POST', body: '{}' })).json()))
  expect(a[0]).toEqual({ ich: 'x', zeilen }); expect(a[1].zeilen).toEqual(zeilen); expect(rufe).toHaveLength(2); expect(rufe[1].n).toBeLessThan(rufe[0].n / 8)
})
it('einmal je Stunde ; danach fragt es wieder und legt nichts doppelt ab', async () => {
  const s = sb(); await teileVorab({ sb: s, konto: 'k1', jetzt: 0 }); expect(await teileVorab({ sb: s, konto: 'k1', jetzt: WIEDER_MS - 1 })).toBe(null); expect(rufe).toHaveLength(1); expect(await teileVorab({ sb: s, konto: 'k1', jetzt: WIEDER_MS })).toBe(0); expect(rufe).toHaveLength(2)
})
it('Funktion fehlt oder Netz weg : still, eine Anfrage, nichts abgelegt ; ohne Konto keine', async () => {
  status = 404; expect(await teileVorab({ sb: sb(), konto: 'k1' })).toBe(null); expect(rufe).toHaveLength(1); expect(m.size).toBe(0); expect(await teileVorab({ sb: sb(), konto: null })).toBe(null); expect(rufe).toHaveLength(1)
})
it('abgemeldet, während die Antwort unterwegs war : nichts bleibt', async () => { verz = 30; const p = teileVorab({ sb: sb(), konto: 'k1' }); await new Promise((r) => setTimeout(r, 10)); await teileVergessen(); expect(await p).toBe(0); expect(m.size).toBe(0) })
