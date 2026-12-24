// Das erste Öffnen im Voraus: einmal, nur wenn nichts da ist, und derselbe Motor für den, der mitten darin öffnet. Alles erfunden.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
vi.mock('../../host/porten.js', () => ({ PORTEN: null }))
vi.mock('../../../../supabase.js', () => ({ supabase: null }))
vi.mock('../../rechte/planspielRechte.js', () => ({ planspielRechte: () => ({}) }))
const B = vi.hoisted(() => ({ da: false, gibt: [] }))
vi.mock('../../host/buehne.js', () => ({ sitzungDa: () => B.da, buehneNeu: (o) => { o.antrieb({ gib: (p) => { B.gibt.push(p); B.da = true; o.letzte.ablegen({ gelesen: p.gelesen }) } }); B.o = o; return { stop() {} } } }))
import { aufgehobenAm, stadtVorbereiten, stadtAbwarten } from '../stadt.js'
import { listeVorbereiten, stadtTeile, vorbereiten, vorbereitenPlanen, _vergessen, ANLAUF_MS, ANLAUF_BEREIT_MS } from '../anstoss.js'
import { halterNeu } from '../../host/halten.js'
import { AUFFRISCHEN_MS } from '../../josan/bereit.js'

const JETZT = 10_000_000
function welt() {
  const W = { motoren: [], wer: 'konto', ablage: { ablegen: vi.fn(async () => {}) } }, H = halterNeu()
  W.porten = { wer: () => W.wer, wartet: () => H.wartet() || H.laeuft(), halten: (o) => H.nehmen(o), mensch: () => null,
    antrieb: (o) => { const m = { o, stand: null, wecken: vi.fn(async () => {}), stop: vi.fn() }; W.motoren.push(m); return { wecken: m.wecken, tabellen: async () => ['x'], stand: () => m.stand, kannWarten: () => true, stop: m.stop } },
    horcher: () => ({ stop() {}, zustand: () => null }) }
  W.los = (x = {}) => stadtVorbereiten({ profil: 'chefin', porten: W.porten, ablage: W.ablage, jetzt: JETZT, ...x }); return W
}
const P = (x) => ({ gelesen: JETZT, werte: new Map(), nichtGelesen: [], ...x })
beforeEach(() => { vi.useFakeTimers(); B.da = false; B.gibt = []; _vergessen() }); afterEach(() => vi.useRealTimers())

describe('die Stadt', () => {
  it('nur der ganze Durchgang wird aufgehoben, einmal', async () => {
    const W = welt(); expect(await W.los()).toBe(true); const { o } = W.motoren[0]; expect(W.motoren[0].wecken).toHaveBeenCalledTimes(1)
    o.gib(P({ erst: true })); o.gib(P({ halb: true })); expect(W.ablage.ablegen).not.toHaveBeenCalled(); o.gib(P()); o.gib(P()); expect(W.ablage.ablegen).toHaveBeenCalledTimes(1); expect(B.o.wer).toBe('konto')
  })
  it('jemand öffnet mitten darin: kein zweiter Motor, die offene Stadt hebt selbst auf', async () => {
    const W = welt(); await W.los(); const N = W.porten.halten({ schluessel: 'konto|chefin', antrieb: W.porten.antrieb, horcher: W.porten.horcher }), gib = vi.fn(() => { B.da = true }), A = N.antrieb({ gib }); A.weiter(); await A.wecken()
    W.motoren[0].o.gib(P()); expect(gib).toHaveBeenCalledTimes(1); expect(W.ablage.ablegen).not.toHaveBeenCalled(); expect(W.motoren).toHaveLength(1); expect(W.motoren[0].wecken).toHaveBeenCalledTimes(1)
  })
  it('ein anderes Konto ist inzwischen da: nichts wird aufgehoben', async () => { const W = welt(); await W.los(); W.wer = 'anders'; W.motoren[0].o.gib(P()); expect(W.ablage.ablegen).not.toHaveBeenCalled() })
  it('frisch, schon offen, kein Konto, kein Recht: kein Motor', async () => {
    const W = welt(); expect(await W.los({ gelesen: JETZT - 1000 })).toBe(false); expect(await W.los({ profil: 'mitarbeiter' })).toBe(false); B.da = true; expect(await W.los()).toBe(false); B.da = false; W.wer = null; expect(await W.los()).toBe(false); expect(W.motoren).toHaveLength(0)
  })
  it('SRV2 josan:stadt_bereit_1224: eine Lesung über 30 Minuten wird erneuert, eine jüngere nicht', async () => {
    const W = welt(), alt = AUFFRISCHEN_MS; expect(await W.los({ gelesen: JETZT - alt + 1, alt })).toBe(false); expect(W.motoren).toHaveLength(0); expect(await W.los({ gelesen: JETZT - alt, alt })).toBe(true); W.motoren[0].o.gib(P()); expect(W.ablage.ablegen).toHaveBeenCalledTimes(1)
  })
  it('« noch nie » und « nicht gelesen » sind zweierlei', async () => {
    const sb = (r) => ({ from: () => ({ select: () => ({ like: async () => r }) }) }), code = async () => 'form-2'
    expect(await aufgehobenAm({ sb: sb({ data: [] }), code })).toBe(null); expect(await aufgehobenAm({ sb: sb({ error: {} }), code })).toBe(undefined); expect(await aufgehobenAm({ sb: sb({ data: [] }), code: async () => null })).toBe(undefined)
    expect(await aufgehobenAm({ sb: sb({ data: [{ hinterlegt_am: '2026-12-24T01:00:00Z' }, { hinterlegt_am: '2026-12-24T00:00:00Z' }] }), code })).toBe(Date.parse('2026-12-24T00:00:00Z'))
  })
})
describe('der Anstoß', () => {
  const o = (x) => ({ an: () => true, wer: () => 'k', profil: () => 'chefin', darf: async () => true, seiten: vi.fn(async () => {}), liste: vi.fn(async () => {}), stadt: vi.fn(async () => {}), ...x })
  it('Schlüssel AUS: nichts, auch kein Merken ; AN: Liste, dann Stadt, einmal je Sitzung', async () => {
    const a = o({ an: () => false }); expect(await vorbereiten(a)).toBe(false); expect(a.liste).not.toHaveBeenCalled()
    const b = o(); expect(await vorbereiten(b)).toBe(true); expect(await vorbereiten(b)).toBe(false); expect(b.liste).toHaveBeenCalledTimes(1); expect(b.stadt).toHaveBeenCalledTimes(1); expect(b.liste.mock.invocationCallOrder[0]).toBeLessThan(b.stadt.mock.invocationCallOrder[0])
  })
  it('ein Mitarbeiter (kein Profil im Büro) oder ein Profil ohne Stadt: Schluss, bevor etwas geladen wird', async () => {
    for (const x of [{ profil: () => null }, { profil: () => '' }, { wer: () => null }]) { const darf = vi.fn(async () => true), a = o({ ...x, darf }); expect(await vorbereiten(a)).toBe(false); expect(darf).not.toHaveBeenCalled(); expect(a.liste).not.toHaveBeenCalled(); expect(a.stadt).not.toHaveBeenCalled() }
    const b = o({ wer: () => 'm', profil: () => 'mitarbeiter', darf: async () => false }); expect(await vorbereiten(b)).toBe(false); expect(b.liste).not.toHaveBeenCalled(); expect(b.stadt).not.toHaveBeenCalled()
  })
  it('die Liste fällt: die Stadt kommt trotzdem ; das Konto wechselt: Schluss', async () => {
    const leise = vi.spyOn(console, 'warn').mockImplementation(() => {}), a = o({ liste: async () => { throw new Error('x') } }); await vorbereiten(a); expect(a.stadt).toHaveBeenCalled(); leise.mockRestore()
    let w = 'k'; const b = o({ profil: () => 'qm', wer: () => w, liste: async () => { w = 'z' } }); expect(await vorbereiten(b)).toBe(false); expect(b.stadt).not.toHaveBeenCalled()
  })
  it('der Katalog kommt nur für wen die Stadt offen ist, und nicht beim Sparen von Daten', async () => {
    const katalog = vi.fn(async () => 3), sparen = () => false; expect(await stadtTeile('qm', { offen: async () => false, katalog, sparen })).toBe(false); expect(katalog).not.toHaveBeenCalled()
    expect(await stadtTeile('chefin', { offen: async () => true, dateien: async () => 0, katalog, sparen: () => true })).toBe(true); expect(katalog).not.toHaveBeenCalled(); await stadtTeile('chefin', { offen: async () => true, dateien: async () => 0, katalog, sparen }); expect(katalog).toHaveBeenCalledTimes(1)
  })
  it('wartet, bis die Seite sichtbar ist, und läuft dann einmal', () => {
    let h = null; const dok = { visibilityState: 'hidden', addEventListener: (_n, f) => { h = f }, removeEventListener: () => { h = null } }, los = vi.fn(async () => {}), ruhe = (f) => { f(); return () => {} }
    vorbereitenPlanen({ los, ruhe, dok }); expect(los).not.toHaveBeenCalled(); dok.visibilityState = 'visible'; h(); expect(los).toHaveBeenCalledTimes(1); expect(h).toBe(null)
  })
  it('SRV2 josan:stadt_bereit_1224 AN: zuerst die Stadt, dann die Liste ; fällt die Stadt, kommt die Liste trotzdem', async () => {
    const folge = [], a = o({ stadtZuerst: () => true, stadt: async () => { await null; folge.push('stadt') }, liste: async () => { folge.push('liste') } }); expect(await vorbereiten(a)).toBe(true); expect(folge).toEqual(['stadt', 'liste']); _vergessen()
    const leise = vi.spyOn(console, 'warn').mockImplementation(() => {}), b = o({ stadtZuerst: () => true, stadt: async () => { throw new Error('x') } }); await vorbereiten(b); expect(b.liste).toHaveBeenCalledTimes(1); leise.mockRestore()
  })
  it('SRV2 stadtAbwarten: der ganze Durchgang, sonst nach der Frist weiter', async () => {
    const mitlesen = vi.fn(async () => ({ gelesen: 1 })), porten = { wer: () => 'k', mitlesen }; expect(await stadtAbwarten({ profil: 'chefin', maxMs: 9, porten })).toBe(true); expect(mitlesen).toHaveBeenCalledWith({ schluessel: 'k|chefin', maxMs: 9 }); mitlesen.mockResolvedValue(null); expect(await stadtAbwarten({ profil: 'chefin', maxMs: 9, porten })).toBe(false)
  })
  it('SRV2 AN: nach 5 Sekunden, sobald die App ruht ; AUS: wie bisher nach 12 ; nie zweimal', async () => {
    const dok = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} }, ruhe = (f, { verzoegerung = 0 } = {}) => { const t = setTimeout(f, verzoegerung); return () => clearTimeout(t) }
    for (const [an, ms] of [[true, ANLAUF_BEREIT_MS], [false, ANLAUF_MS]]) { const los = vi.fn(async () => {}); vorbereitenPlanen({ frueh: () => an, los, ruhe, dok }); await vi.advanceTimersByTimeAsync(ms - 1); expect(los).not.toHaveBeenCalled(); await vi.advanceTimersByTimeAsync(2); expect(los).toHaveBeenCalledTimes(1); await vi.advanceTimersByTimeAsync(60000); expect(los).toHaveBeenCalledTimes(1) }
    const los = vi.fn(async () => {}), ab = vorbereitenPlanen({ frueh: () => true, los, ruhe, dok }); ab(); await vi.advanceTimersByTimeAsync(60000); expect(los).not.toHaveBeenCalled()
  })
  it('die Liste: schon etwas da, keine Rechnung ; sonst warten, bis sie fertig ist', async () => {
    let s = { rechnet: true }, f = null; const halt = vi.fn(), geteilt = vi.fn(() => ({ stand: () => s, abonnieren: (g) => { f = g; return () => {} }, halt })), mit = (da) => ({ an: () => true, teile: { berechnetPorten: () => ({ ablage: { holen: async () => da } }), berechnetGeteilt: geteilt } })
    expect(await listeVorbereiten('chefin', mit({ gelesen: 1 }))).toBe(false); expect(geteilt).not.toHaveBeenCalled()
    const p = listeVorbereiten('chefin', mit(null)); await vi.advanceTimersByTimeAsync(0); expect(halt).not.toHaveBeenCalled(); s = { rechnet: false }; f(); expect(await p).toBe(true); expect(halt).toHaveBeenCalledTimes(1)
  })
})
