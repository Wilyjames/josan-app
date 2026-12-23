// C2-PROFILE13 · 23.12.2026 — was der Server nur der Leitung gibt, fragt ein anderes Profil gar nicht erst an ; die Antwort bleibt dieselbe Ablehnung.
import { describe, it, expect, vi } from 'vitest'
import { leitungRpc } from '../nurLeitung.js'
import { nichtLesbar, KEIN_RECHT } from '../nichtGelesen.js'
import { fehlerArt, BUERO, LEITUNG } from '../rechte.js'
import { teil as motorenlesen } from '../teile/motorenlesen.js'
import { teil as netzv } from '../teile/netzv.js'
import { teil as signale } from '../teile/signale.js'

const K = (profil, x = {}) => ({ profil, heute: '2026-12-23', kw: 52, jetzt: 1, einmal: async () => null, Q: {}, sb: { rpc: vi.fn(async () => ({ data: null, error: { code: '42501', message: 'Nur Geschäftsführung oder Administrator' } })) }, ...x })
describe('nur für die Leitung', () => {
  it('13 Profile: keine Anfrage, dieselbe Ablehnung ; Leitung und ein benanntes Recht: gefragt', async () => {
    for (const p of BUERO) { const k = K(p), r = await leitungRpc(k, 'x'); expect(k.sb.rpc).not.toHaveBeenCalled(); expect(r).toMatchObject({ data: null, error: { code: '42501' } }); expect(nichtLesbar(r.error)).toBe(KEIN_RECHT); expect(nichtLesbar('x: ' + r.error.message)).toBe(KEIN_RECHT); expect(fehlerArt(r.error)).toBe('verborgen') }
    for (const p of LEITUNG) { const k = K(p); await leitungRpc(k, 'x', { a: 1 }); expect(k.sb.rpc).toHaveBeenCalledWith('x', { a: 1 }) }
    const k = K('qm'); await leitungRpc(k, 'x', {}, true); expect(k.sb.rpc).toHaveBeenCalledTimes(1)
  })
  it('die Teile sagen mit und ohne Anfrage dasselbe', async () => {
    const NUR = ['planspiel_motoren_lesen_1223', 'netz_zwilling_verlauf', 'planspiel_signale_zahlen']
    for (const t of [motorenlesen, netzv, signale]) {
      const lauf = async (p) => { const k = K(p); let r; try { r = await t.rechne(k) } catch (e) { r = String(e.message) } return [r, k.sb.rpc.mock.calls.map((c) => c[0]).filter((n) => NUR.includes(n))] }
      const [a, gefragt] = await lauf('master'), [b, still] = await lauf('lnb'); expect(gefragt, t.name).toHaveLength(1); expect(still, t.name).toEqual([]); expect(JSON.stringify(b), t.name).toBe(JSON.stringify(a))
    }
  })
})
