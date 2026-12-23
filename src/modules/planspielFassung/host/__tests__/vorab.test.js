// C2-PLAN-BILD · 23.12.2026 — die aufgehobene Lesung vor dem Klick: einmal gefragt, einmal genommen, nie für ein anderes Konto, nie nach der Abmeldung.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { vorabHolen, letzteMitVorab, vorabVergessen, FRISCH_MS } from '../vorab.js'
import { neueSeite, beimKlick } from '../../../planspiel1215/host/codeVorladen1219.js'

beforeEach(() => vorabVergessen())
const welt = (wert = { d1: 'a' }) => { const W = { holen: vi.fn(async () => wert), ab: vi.fn() }; W.neu = vi.fn(() => ({ holen: W.holen, ablegen: W.ab })); return W }
const o = (W, x = {}) => ({ sb: null, wer: 'k1', profil: 'chefin', neu: W.neu, jetzt: 1000, ...x })
describe('die Lesung vor dem Klick', () => {
  it('der Klick nimmt, was schon unterwegs ist ; „Noch einmal versuchen“ fragt neu', async () => {
    const W = welt(); expect(vorabHolen(o(W))).toBe(true); expect(vorabHolen(o(W))).toBe(false); expect(W.holen).toHaveBeenCalledTimes(1)
    const L = letzteMitVorab(o(W, { jetzt: 2000 })); expect(await L.holen()).toEqual({ d1: 'a' }); expect(W.holen).toHaveBeenCalledTimes(1); expect(L.ablegen).toBe(W.ab); await L.holen(); expect(W.holen).toHaveBeenCalledTimes(2)
  })
  it('anderes Konto, anderes Profil, zu alt, abgemeldet: neu gefragt', async () => {
    for (const x of [{ wer: 'k2' }, { profil: 'master' }, { jetzt: 1000 + FRISCH_MS }]) { vorabVergessen(); const W = welt(); vorabHolen(o(W)); await letzteMitVorab(o(W, x)).holen(); expect(W.holen).toHaveBeenCalledTimes(2) }
    let hoer; const sb = { auth: { onAuthStateChange: (f) => { hoer = f } } }; vorabVergessen(); const W = welt(); vorabHolen(o(W, { sb })); hoer('SIGNED_OUT'); await letzteMitVorab(o(W)).holen(); expect(W.holen).toHaveBeenCalledTimes(2)
  })
  it('kein Konto, kein Büro: nichts gefragt ; nichts da: der Klick fragt selbst', async () => {
    const W = welt(null); expect(vorabHolen(o(W, { wer: null }))).toBe(false); expect(vorabHolen(o(W, { profil: 'mitarbeiter' }))).toBe(false); expect(vorabHolen(o(W, { profil: 'gibtsnicht' }))).toBe(false); expect(W.neu).not.toHaveBeenCalled(); expect(vorabHolen(o(welt(), { profil: 'teamleiter' }))).toBe(true); vorabVergessen()
    vorabHolen(o(W)); await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); await letzteMitVorab(o(W)).holen(); expect(W.holen).toHaveBeenCalledTimes(2)
  })
})
describe('die Stadt von früher liest nicht mehr voraus, wenn der Reiter die neue Seite öffnet', () => {
  const e = { target: { closest: () => ({ getAttribute: () => 'false' }) } }
  it('Schlüssel an und Leitung: nichts ; sonst wie bisher', () => {
    expect(neueSeite('chefin', () => true)).toBe(true); expect(neueSeite('chefin', () => false)).toBe(false); expect(neueSeite('teamleiter', () => true)).toBe(false); expect(neueSeite('chefin', () => { throw new Error('x') })).toBe(false)
    const v = vi.fn(), r = { an: () => true, profil: () => 'chefin', heute: () => '2026-12-23', sofort: () => ({ quellenVorziehen: v }), jetzt: () => 1e12 }
    expect(beimKlick(e, { ...r, neu: () => true })).toBe(false); expect(v).not.toHaveBeenCalled(); expect(beimKlick(e, { ...r, neu: () => false })).toBe(true); expect(v).toHaveBeenCalledTimes(1)
  })
})
