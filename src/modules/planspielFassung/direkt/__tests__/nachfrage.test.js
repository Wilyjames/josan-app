// Was die Seite erst erbittet, wenn jemand es ansieht (../nachfrage.js): der ältere Verlauf und die Wirkung der Einstellungen.
import { describe, it, expect, beforeEach } from 'vitest'
import { GEFRAGT, OFFEN, OHNE_FRAGE, VERLAUF_TAGE, nameVon, nachfragen } from '../nachfrage.js'
import { ereignisseAus } from '../zeit/wochen.js'
import { datenAus } from '../zeit/daten.js'
import { berlin } from '../kontext.js'
import { teil as wirkung } from '../teile/einst_wirkung.js'
import { RUFE } from '../arbeiter/vorrat.gen.js'

const bt = (t) => berlin(Date.parse(t))   // so ruft teile/vergangen.js: mit dem Text der Zeit, nie mit einer Zahl
beforeEach(() => { GEFRAGT.ab = null; GEFRAGT.wirkung = false })
describe('die Bitte der Seite', () => {
  it('wird genau ein Teil ; alles andere heißt wie bisher: alles neu lesen', () => {
    expect(nameVon({ verlaufAb: '2026-12-01' })).toEqual(['verlauf-ab:2026-12-01']); expect(nameVon({ wirkung: 1 })).toEqual(['einst-wirkung']); for (const d of [{}, null, { verlaufAb: 'gestern' }, { verlaufAb: 5 }]) expect(nameVon(d)).toBe(null)
  })
  it('der älteste Wunsch gilt, ein jüngerer nimmt nichts zurück ; Tabellen gehen unverändert durch', () => {
    const t = new Set(['event_log']); expect(nachfragen(t)).toBe(t)
    expect([...nachfragen(new Set(['verlauf-ab:2026-12-01', 'files']))].sort()).toEqual(['files', 'nochmal:verlauf_roh']); nachfragen(new Set(['verlauf-ab:2026-12-08'])); expect(GEFRAGT.ab).toBe('2026-12-01')
    expect([...nachfragen(new Set(['einst-wirkung']))]).toEqual(['nochmal:einst_wirkung']); expect(GEFRAGT.wirkung).toBe(true)
  })
  it('eine Seite, die nicht bitten kann, bekommt alles, und danach nimmt kein Wunsch es zurück', () => { nachfragen(new Set(OHNE_FRAGE)); expect(GEFRAGT).toEqual({ ab: '', wirkung: true }); nachfragen(new Set(['verlauf-ab:2026-12-01'])); expect(GEFRAGT.ab).toBe('') })
})
describe('was erst zum Teil gelesen ist, sagt es', () => {
  const seit = Date.parse('2026-12-09T00:00:00+01:00'), e = (t) => ({ t, text: 'x', nach: 'n' }), ereignisse = [e('2026-12-10T09:00:00.000Z'), e('2026-12-15T09:00:00.000Z')], V = { von: ereignisse[0].t, seit, ereignisse }
  it('eine Woche davor ist nicht gelesen, nie „0“ ; die Woche dazwischen beginnt am ersten gelesenen Tag, auch wenn an ihm nichts steht', () => {
    expect(ereignisseAus(V, '2026-11-30', '2026-12-06', bt)).toBe(null); expect(ereignisseAus(V, '2026-12-07', '2026-12-13', bt)).toMatchObject({ n: 1, ab: '2026-12-09' }); const w = ereignisseAus(V, '2026-12-14', '2026-12-20', bt); expect(w.n).toBe(1); expect(w.ab).toBeFalsy()
    expect(ereignisseAus({ von: null, seit, ereignisse: [] }, '2026-12-14', '2026-12-20', bt)).toMatchObject({ n: 0 })
  })
  it('„kein Eintrag“ nennt den Tag, ab dem gelesen ist', () => {
    const q = { nichtGelesen: {}, schichten: [{ b: 0, d: 1, tag: '2026-12-22', montag: '2026-12-21', ende: null, jetzt: 0 }], ersterEintrag: () => null }, o = { berlinTag: bt, heute: '2026-12-23' }
    expect(JSON.stringify(datenAus({ ...q, seit: '2026-12-09' }, o).d['schicht:0-1'])).toContain('kein Eintrag im gelesenen Verlauf seit 09.12.2026'); expect(JSON.stringify(datenAus(q, o).d['schicht:0-1'])).toContain('kein Eintrag im gelesenen Verlauf"')
  })
})
describe('die Öffnung bleibt leicht', () => {
  it('zwei Wochen ; keine Einstellung wird gerechnet, auch nicht im Vorrat', async () => { expect(VERLAUF_TAGE).toBe(14); expect(await wirkung.rechne({})).toEqual({ EWIRK: OFFEN }); expect(JSON.stringify(RUFE)).not.toMatch(/zwilling_(regler_ziel|frist_wirkung)/) })
})
