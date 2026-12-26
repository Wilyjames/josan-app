import { describe, expect, it } from 'vitest'
import { mitPsa } from '../form/psaRaum.js'
import { zaehlt, dinge } from '../form/raumInhalt.js'
const psa = (id, mindest) => ({ id: `psa:${id}`, art: 'material', name: `Artikel ${id}`, stufe: 'beschaffen', zustand: 'blockiert', bedingungen: [{ id: 'mindest', zustand: mindest }] })
const vw = { achse: { stufen: [{ id: 'empfang' }] }, objekte: [{ id: 'dokument:1', stufe: 'empfang' }] }
describe('PSA in der Verwaltung, Kosten einzeln gezählt (A6, 26.12.2026)', () => {
  it('nur was unter dem Mindestbestand liegt, mit derselben Kennung', () => {
    const m = mitPsa(vw, { objekte: [psa('a', 'offen'), psa('b', 'ok'), psa('c', 'ohne'), { id: 'bedarf:1' }] })
    expect(m.achse.stufen.map((q) => q.id)).toEqual(['empfang', 'psa']); expect(m.objekte.map((o) => [o.id, o.stufe])).toEqual([['dokument:1', 'empfang'], ['psa:a', 'psa']])
  })
  it('ohne Recht, ohne Lesung oder ohne Mangel bleibt das Haus, wie es ist', () => {
    expect(mitPsa(vw, null)).toBe(vw); expect(mitPsa(vw, { objekte: [psa('b', 'ok')] })).toBe(vw); expect(mitPsa(null, { objekte: [psa('a', 'offen')] })).toBe(null)
  })
  it('eine gebündelte Kostenkarte zählt jeden ihrer Posten', () => {
    const g = { id: 'kosten-gruppe:x', bedingungen: [...'123456'].map((n) => ({ id: `k:${n}` })).concat({ id: 'ort' }) }, k = (n) => ({ id: `kosten:${n}` })
    expect(zaehlt([g, k(7), k(8), k(9)], 'statistiker')).toBe('9 Kostenposten'); expect(dinge([g, k(7)])).toBe(7)
  })
})
