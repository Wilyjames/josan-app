// Die Stadt geht vor: ihre Dateien kommen mit dem Tippen, der verdeckte Rechner wartet. Alles erfunden.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'
const z = vi.hoisted(() => ({ modul: true, fuer: true }))
vi.mock('../../../../lib/zwillingModul1224.js', async (echt) => ({ ...(await echt()), zwillingModulAn: () => z.modul }))
vi.mock('../../../planspiel1215/host/fassungRecht1223.js', () => ({ fassungFuer: () => z.fuer }))
import { nachDerStadt, stadtOffen, SCHRITT_MS } from '../vorrang.js'
import { stadtDateien, stadtVerlangt, dateienAus, dateienVorDemTippen, _dateienVergessen } from '../stadtDateien.js'
import { teilSetzen, STADT, UEBERBLICK } from '../../../../lib/zwillingModul1224.js'

beforeEach(() => { z.modul = true; z.fuer = true; _dateienVergessen(); teilSetzen(UEBERBLICK) }); afterEach(() => { teilSetzen(UEBERBLICK); vi.unstubAllGlobals() })
describe('der verdeckte Rechner wartet', () => {
  it('Stadt zu: niemand wartet ; offen: bis sie zugeht, höchstens die Höchstzeit', async () => {
    const warte = vi.fn(async () => {}); await nachDerStadt({ offen: () => false, warte }); expect(warte).not.toHaveBeenCalled()
    let n = 0; await nachDerStadt({ offen: () => n++ < 3, warte }); expect(warte).toHaveBeenCalledTimes(3)
    warte.mockClear(); await nachDerStadt({ offen: () => true, warte, maxMs: SCHRITT_MS * 5 }); expect(warte).toHaveBeenCalledTimes(5)
  })
  it('offen heißt: der Rahmen ist da, oder gerade verlangt ; Schlüssel des Moduls AUS: nur der Rahmen zählt', () => {
    let da = null; vi.stubGlobal('document', { querySelector: () => da }); expect(stadtOffen()).toBe(false); teilSetzen(STADT); expect(stadtOffen()).toBe(true); z.modul = false; expect(stadtOffen()).toBe(false); da = {}; expect(stadtOffen()).toBe(true)
  })
})
describe('die Dateien der Stadt', () => {
  const seiten = { '/planspiel-fassung/stadt.html': '<link href="/planspiel-fassung/ps-15b77403.css"><img src="/planspiel-fassung/stadt-69c4ca35.webp"><a href="/">x</a>', '/planspiel-fassung/direkt.html': '<script src="/planspiel-fassung/buehne-fb6f5fb0.js"></script>' }
  const hole = () => vi.fn(async (u) => ({ ok: true, text: async () => seiten[u], arrayBuffer: async () => new ArrayBuffer(1) }))
  it('nennt genau die Dateien mit Fingerabdruck ; die echten Seiten im Build haben welche', () => {
    expect(dateienAus(seiten['/planspiel-fassung/stadt.html'])).toEqual(['/planspiel-fassung/ps-15b77403.css', '/planspiel-fassung/stadt-69c4ca35.webp']); expect(dateienAus('<div id="root"></div>')).toEqual([])
    const zwei = '<img src="/planspiel-fassung/stadt-69c4ca35.webp" srcset="/planspiel-fassung/stadtklein-0a1b2c3d.webp 1300w, /planspiel-fassung/stadt-69c4ca35.webp 2600w" sizes="(max-width:620px) 1px, 2600px">'; expect(dateienAus(zwei, true)).toEqual(['/planspiel-fassung/stadtklein-0a1b2c3d.webp']); expect(dateienAus(zwei, false)).toEqual(['/planspiel-fassung/stadt-69c4ca35.webp'])
    const l = dateienAus(readFileSync('public/planspiel-fassung/stadt.html', 'utf8')); expect(l.length).toBeGreaterThanOrEqual(5); expect(l.some((x) => /\.webp$/.test(x))).toBe(true); expect(l.some((x) => /\.css$/.test(x))).toBe(true); expect(l.some((x) => /\.js$/.test(x))).toBe(true)
  })
  it('einmal je Sitzung ; ein Fehlschlag gilt nicht als geholt', async () => {
    const h = hole(); await Promise.all([stadtDateien({ hole: h }), stadtDateien({ hole: h })]); expect(h).toHaveBeenCalledTimes(5); _dateienVergessen()
    expect(await stadtDateien({ hole: async () => ({ ok: false, status: 503 }) })).toBe(0); expect(await stadtDateien({ hole: h })).toBe(3)
  })
  it('erst beim Tippen auf die Stadt, nur für wen sie offen ist', () => {
    const holen = vi.fn(), ab = stadtVerlangt('chefin', { holen }); expect(holen).not.toHaveBeenCalled(); teilSetzen(STADT); expect(holen).toHaveBeenCalledTimes(1); ab(); teilSetzen(UEBERBLICK); teilSetzen(STADT); expect(holen).toHaveBeenCalledTimes(1)
    z.fuer = false; expect(stadtVerlangt('lohn', { holen })).toBe(undefined); z.fuer = true; z.modul = false; expect(stadtVerlangt('chefin', { holen })).toBe(undefined); expect(holen).toHaveBeenCalledTimes(1)
  })
  it('K7: vor dem Tippen, sobald die Lesung unterwegs ist ; zuerst der Code, dann die Bilder ; Datensparen oder keine Stadt: nichts', async () => {
    const holen = vi.fn(async () => 3); expect(await dateienVorDemTippen('chefin', { holen, spart: () => false })).toBe(3); expect(await dateienVorDemTippen('chefin', { holen, spart: () => true })).toBe(0); z.fuer = false; expect(await dateienVorDemTippen('lohn', { holen, spart: () => false })).toBe(0); expect(holen).toHaveBeenCalledTimes(1); z.fuer = true
    _dateienVergessen(); const h = hole(); await stadtDateien({ hole: h }); const u = h.mock.calls.map((c) => c[0]); expect(u.indexOf('/planspiel-fassung/ps-15b77403.css')).toBeLessThan(u.indexOf('/planspiel-fassung/stadt-69c4ca35.webp')); _dateienVergessen()
  })
})
