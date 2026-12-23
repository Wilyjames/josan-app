import { describe, expect, it } from 'vitest'
import { QM_STUFEN, qmSechs } from '../form/qmRaeume.js'
import { HAUS_LISTE } from '../form/hausListe.js'
import { QM_RAEUME } from '../../../audit/qmLage.js'
const o = (id, stufe, zustand = 'offen', art = 'x') => ({ id, stufe, zustand, art }), haus = (objekte, nichtGelesen = []) => ({ achse: { stufen: [{ id: 'a' }] }, objekte, nichtGelesen })
const qm = (objekte) => ({ achse: { stufen: [{ id: 'festgestellt' }, { id: 'geschlossen' }] }, objekte, inhalte: [{ name: 'Audit vorbereiten', stufe: 'vorher', art: 'geste' }, { name: 'Maßnahme', stufe: 'massnahme', art: 'ablauf' }], nichtGelesen: [] })
const raeume = (m) => Object.fromEntries(m.achse.stufen.map((s) => [s.id, m.objekte.filter((x) => x.stufe === s.id).map((x) => x.id)]))
describe('das Haus QM steht wie die QM-Übersicht der App', () => {
  it('sechs Räume, gleiche Wörter und gleiche Reihenfolge wie der Schirm, auch in der Hausliste', () => {
    expect(QM_STUFEN.map((s) => [s.id, s.name])).toEqual(QM_RAEUME.map((r) => [r.code, r.wort])); expect(HAUS_LISTE.qm.r.map(([n]) => n)).toEqual(QM_RAEUME.map((r) => r.wort))
  })
  it('jedes Ding in seinem Raum, einmal ; die Dinge der anderen Häuser sind dieselben ; was ok ist, bleibt draußen', () => {
    const H = { einsatzleitung: haus([o('schicht:1', 'besetzung', 'blockiert', 'schicht'), o('schicht:2', 'bestaetigung', 'offen', 'schicht'), o('schicht:3', 'durchfuehrung', 'offen', 'schicht')]), verwaltung: haus([o('dokument:1', 'bald'), o('dokument:2', 'gueltig', 'ok')]), berichte: haus([o('ln:1', 'korrektur', 'blockiert'), o('ln:2', 'kw')], ['Archiv']), material: haus([o('bedarf:1', 'bedarf', 'blockiert')]) }
    const m = qmSechs(qm([o('abweichung:1', 'festgestellt'), o('abweichung:2', 'wirksamkeit'), o('einweisung:1', 'vorher'), o('schulung:1', 'vorher'), o('audit:1', 'vorher')]), (h) => H[h] || null, HAUS_LISTE)
    expect(raeume(m)).toEqual({ einsatzbereitschaft: ['einweisung:1', 'schicht:1', 'schicht:2', 'bedarf:1'], kontrollen: [], abweichungen: ['abweichung:1'], qualifikationen: ['schulung:1', 'dokument:1'], audits: ['abweichung:2', 'audit:1', 'ln:1'], datenqualitaet: [] })
    expect(m.achse.stufen[0].text).toContain('nicht gelesen: Unterkunft'); expect(m.achse.stufen[5].leer).toContain('LN-Management'); expect(m.inhalte.map((x) => x.stufe)).toEqual(['audits', 'abweichungen'])
  })
  it('kein Modell, oder eines ohne die Räume von QM: unverändert', () => { expect(qmSechs(null, () => null, HAUS_LISTE)).toBeNull(); const m = haus([]); expect(qmSechs(m, () => null, HAUS_LISTE)).toBe(m) })
})
