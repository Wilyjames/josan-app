// Leitwerk und Zwilling-Steuerung im Voraus: nur die Leitung, nie ein Fehler gemerkt, nie die Lesung eines anderen Kontos. Alles erfunden.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
const z = vi.hoisted(() => ({ an: true, drole: 'chefin', laden: 0, gesehen: [] }))
vi.mock('../../../../data/backendFlag.js', () => ({ schalterAn: (k) => z.an && k === 'planspiel:vorbereiten_1224' }))
vi.mock('../../../../lib/akteurKarte.js', () => ({ verlaufAkteur: () => ({ drole: z.drole }) }))
import { seitenVorbereiten } from '../anstoss.js'
import { merken, gemerkt, HALTBAR_MS, _gemerktVergessen } from '../gemerkt.js'

beforeEach(() => { z.an = true; z.drole = 'chefin'; _gemerktVergessen(); vi.stubGlobal('window', { storage: { kontoId: () => 'k1' } }) }); afterEach(() => vi.unstubAllGlobals())
describe('die Seiten im Voraus', () => {
  it('nur für die Leitung ; fällt eine, kommt die andere trotzdem', async () => {
    const leise = vi.spyOn(console, 'warn').mockImplementation(() => {}), leitwerk = vi.fn(async () => {}), steuerung = vi.fn(async () => { throw new Error('x') })
    for (const p of ['qm', 'lnb', 'mitarbeiter']) expect(await seitenVorbereiten(p, { leitwerk, steuerung })).toBe(false); expect(leitwerk).not.toHaveBeenCalled(); expect(steuerung).not.toHaveBeenCalled()
    expect(await seitenVorbereiten('master', { leitwerk, steuerung })).toBe(true); expect(leitwerk).toHaveBeenCalledTimes(1); leise.mockRestore()
  })
  it('gemerkt: dasselbe Objekt, bis es zu alt ist ; ein Fehler ersetzt nichts', () => {
    const d = { pult: 1 }; expect(gemerkt('steuerung')).toBe(null); expect(merken('steuerung', d, { jetzt: 1000 })).toBe(d); expect(gemerkt('steuerung', { jetzt: 2000 })).toBe(d)
    const f = { fehler: true }; expect(merken('steuerung', f, { jetzt: 2000 })).toBe(f); expect(gemerkt('steuerung', { jetzt: 2000 })).toBe(d); expect(gemerkt('steuerung', { jetzt: 1000 + HALTBAR_MS })).toBe(null)
  })
  it('ein anderes Konto oder Profil sieht nichts davon, und das Alte ist beim nächsten Merken weg ; Schlüssel AUS: nichts', () => {
    merken('steuerung', { a: 1 }); z.drole = 'master'; expect(gemerkt('steuerung')).toBe(null); merken('andere', { b: 1 }); z.drole = 'chefin'; expect(gemerkt('steuerung')).toBe(null)
    merken('steuerung', { a: 2 }); z.an = false; expect(gemerkt('steuerung')).toBe(null); z.an = true; _gemerktVergessen(); z.an = false; merken('steuerung', { a: 3 }); z.an = true; expect(gemerkt('steuerung')).toBe(null)
  })
})
