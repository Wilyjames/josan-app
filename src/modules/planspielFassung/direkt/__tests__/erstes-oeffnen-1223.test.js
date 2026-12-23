// K7 · 23.12.2026 — PREMIÈRE OUVERTURE : une clé de l'argent, des Nachweise ou des demandes tombe. La ville s'ouvre avec le plan ; la source tombée est `null`, jamais [] ou 0. DONNÉES INVENTÉES.
import { describe, expect, it } from 'vitest'
import { ohneKopie, teil } from '../teile/quellen.js'
import { schluesselVon } from '../frisch.js'
const L = () => ({ weeks: [{ tag: 'w' }], lnState: { a: 1 }, istState: { b: { st: 'ok' } }, wahr: { durch: { d: 1 }, ist: { b: 1 }, anwesen: { c: 1 }, abschluss: { m: 1 } }, projekte: [{ id: 'p' }], lvMeldungen: [{}], quellen: { lv_erschoepft: [{}], wirtschaft: { projekte: [] }, vorschuss: [{ id: 1 }], ziele: [1] } })
describe('quellen · erstes Öffnen mit einer gefallenen Quelle', () => {
  it('Projekte, Nachträge, Rechnungen: nichts vom Leistungsverzeichnis bleibt, der Plan schon', () => {
    for (const k of ['projekte', 'nachtraege', 'rechnreg', 'rechnungzuordnung']) { const n = ohneKopie(L(), ['state:' + k]); expect(n.projekte, k).toBe(null); expect(n.lvMeldungen).toBe(null); expect(n.quellen).toEqual({ lv_erschoepft: undefined, wirtschaft: undefined, vorschuss: [{ id: 1 }], ziele: [1] }); expect(n.weeks).toEqual([{ tag: 'w' }]); expect(n.gefallen).toBeUndefined() }
  })
  it('Ist-Zeiten, Präsenz, Leistungsnachweise: `null` und beim Namen genannt, damit die App keinen halben Nachweis rechnet', () => {
    expect(ohneKopie(L(), ['state:ist'])).toMatchObject({ istState: null, gefallen: ['ist'], wahr: { ist: null, durch: { d: 1 } } }); expect(ohneKopie(L(), ['state:anwesen'])).toMatchObject({ gefallen: ['anwesen'], wahr: { anwesen: null } })
    expect(ohneKopie(L(), ['state:ln'])).toMatchObject({ lnState: null, gefallen: ['ln'] }); expect(ohneKopie(L(), ['state:monatsabschluss']).wahr.abschluss).toBe(null); expect(ohneKopie(L(), ['state:sonstige_antraege']).quellen.vorschuss).toBeUndefined()
  })
  it('der Plan, seine Antworten, die Durchführung und die Stammdaten: ohne sie gibt es keine Woche, der Teil bleibt ein Fehler', () => {
    for (const k of ['plan:index', 'plan:week:x', 'state:conf', 'state:conf2', 'state:durchfuehrung', 'app:stammdaten', '*', 'state:unbekannt']) expect(ohneKopie(L(), ['state:ist', k]), k).toBe(null)
    expect(ohneKopie(null, ['state:ist'])).toBe(null); expect(ohneKopie(L(), [])).toBe(null)
  })
  it('jede dieser Quellen meldet der Teil auch als seine eigene', () => { const { namen } = schluesselVon(teil); for (const k of ['projekte', 'nachtraege', 'rechnreg', 'rechnungzuordnung', 'ist', 'ln', 'anwesen', 'monatsabschluss', 'sonstige_antraege']) expect(namen).toContain('state:' + k) })
})
