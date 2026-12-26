// Z2 26.12.2026 — Wilys Lesung der Stadt rechnet im Worker, nicht auf der Seite. Alles erfunden.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { hintenLesen } from '../lesungHinten.js'
import { motorStarten } from '../lesungArbeiter.js'
import { arbeiterNeu } from '../../../zwillingNeu/kern/arbeiter.js'

afterEach(() => vi.useRealTimers())
const B = { D1: { ma: [] }, D2: {}, kern: {} }, teile = async () => ({ sitzung: async () => ({ access_token: 'x', refresh_token: 'geheim' }) })
/** Ein Worker aus Papier ; `tut(d, sag)` : was er auf eine Nachricht antwortet. */
const papier = (tut) => { const w = { post: [], aus: vi.fn() }; w.neu = (o) => arbeiterNeu({ ...o, neu: () => { const W = { postMessage: (d) => { w.post.push(d); queueMicrotask(() => tut(d, (x) => W.onmessage && W.onmessage({ data: x }))) }, terminate: w.aus }; return W } }); return w }

describe('auf der Seite', () => {
  it('ein Auftrag, das Ergebnis, dann ist der Worker weg ; das Erneuerungszeichen der Sitzung bleibt hier', async () => {
    const w = papier((d, sag) => { if (d.art === 'start') sag({ art: 'bereit' }); if (d.art === 'lies') sag({ art: 'gruppe_stadt', nr: d.nr, b: B }) })
    expect(await hintenLesen('chefin', { teile, neu: w.neu })).toBe(B); expect(w.post[0]).toMatchObject({ art: 'start', nur: 'josan', profil: 'chefin' }); expect(JSON.stringify(w.post)).not.toContain('geheim'); expect(w.aus).toHaveBeenCalledTimes(1)
  })
  it('er startet nicht, oder die Lesung bricht: null, dann liest die Seite selbst', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    let w = papier((d, sag) => { if (d.art === 'start') sag({ art: 'geht_nicht', grund: 'Datei fehlt' }) }); expect(await hintenLesen('chefin', { teile, neu: w.neu })).toBe(null); expect(w.aus).toHaveBeenCalled()
    w = papier((d, sag) => { if (d.art === 'start') sag({ art: 'bereit' }); if (d.art === 'lies') sag({ art: 'gruppe_stadt', nr: d.nr, fehler: 'x' }) }); expect(await hintenLesen('chefin', { teile, neu: w.neu })).toBe(null); expect(w.aus).toHaveBeenCalled()
  })
  it('er schweigt: nach der Frist null, und er ist weg', async () => {
    vi.useFakeTimers(); const w = papier((d, sag) => { if (d.art === 'start') sag({ art: 'bereit' }) }), p = hintenLesen('chefin', { teile, neu: w.neu, maxMs: 1000 }); await vi.advanceTimersByTimeAsync(1001); expect(await p).toBe(null); expect(w.aus).toHaveBeenCalled()
  })
  it('kein Worker in diesem Browser: null, ohne einen Versuch', async () => { expect(await hintenLesen('chefin')).toBe(null) })
})
describe('im Worker', () => {
  it('erst die Rechte, dann ein Durchgang mit dem Kontext des Workers ; ein Fehler hat Worte', async () => {
    const aus = [], folge = [], E = { da: async () => { folge.push('rechte') }, kontext: (alt, eben) => { folge.push('kontext'); return { alt, eben } }, schicken: (x) => aus.push(x), karte: vi.fn(), leihe: vi.fn() }
    const M = await motorStarten({ profil: 'qm' }, { richten: () => E, lesen: async (K, profil) => ({ ...B, K, profil }) })
    await M.nachricht({ art: 'karte', karte: { a: 1 } }); expect(E.karte).toHaveBeenCalledWith({ a: 1 }); await M.nachricht({ art: 'lies', nr: 1 }); expect(folge).toEqual(['rechte', 'kontext']); expect(aus[0]).toMatchObject({ art: 'gruppe_stadt', nr: 1, b: { profil: 'qm', K: { eben: true } } })
    const N = await motorStarten({ profil: 'qm' }, { richten: () => E, lesen: async () => { throw new Error('nicht gelesen') } }); await N.nachricht({ art: 'lies', nr: 2 }); expect(aus[1]).toEqual({ art: 'gruppe_stadt', nr: 2, fehler: 'nicht gelesen' })
  })
})
