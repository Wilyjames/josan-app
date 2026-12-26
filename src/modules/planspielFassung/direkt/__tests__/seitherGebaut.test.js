// « Noch nicht gebaut » in der Werkstatt : nur, was wirklich fehlt (SMART-3, 26.12.). Ausgeführt : die echte Lesung des Zwillings, die Form der Häuser.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { schirmName } from '../gesten/tabelle.js'
import { SEITHER_GEBAUT, SEITHER_ORT, seitherGebaut, seitherOrt } from '../seitherGebaut.js'
import fiche from '../../../planspiel1215/lesen/fiche.gen.json'

describe('planspielFassung · direkt · seitherGebaut', () => {
  it('jedes Teil gibt es in der Maquette, dort steht es als nicht gebaut', () => { for (const id of Object.keys(SEITHER_GEBAUT)) expect(fiche.elemente[id].programmiert, id).toBe(false) })
  it('Schlüssel an : gebaut ; aus oder unbekannt : es bleibt bei « noch nicht gebaut »', () => {
    expect(seitherGebaut('haus:element:ap.ln', (k) => k === 'vernetzung:ln_anfordern_1225')).toBe(true); expect(seitherGebaut('haus:element:ap.ln', () => false)).toBe(false)
    expect(seitherGebaut('haus:element:kette.audit_probe.4', () => false)).toBe(false); expect(seitherGebaut('haus:element:zeit.quer', () => false)).toBe(false); expect(seitherGebaut('haus:element:gibt.es.nicht', () => true)).toBe(false); expect(seitherGebaut(null, () => true)).toBe(false); expect(seitherGebaut('haus:element:ap.ln', () => { throw new Error('x') })).toBe(false)
  })
  it('mit allen Schlüsseln bleibt im Zwilling kein Teil offen', () => {
    const orte = ['org.sinne', 'org.haende', 'org.stimme', 'org.gedaechtnis', 'org.sim', 'org.voraus', 'org.vorschlag', 'zw.tuerme', 'rk.stoerung']
    const offen = Object.entries(fiche.elemente).filter(([id, e]) => orte.includes(e.heim) && e.programmiert === false && !seitherGebaut(id, () => true)).map(([id]) => id).sort()
    expect(offen).toEqual([])
  })
  it('jedes gebaute Teil hat seinen Ort, der Ort ist eine Ansicht der App', () => {
    for (const [id, o] of Object.entries(SEITHER_ORT)) expect(schirmName(o.view), id).not.toBe('Bildschirm der App')   // die Stadt nennt den Bildschirm beim Namen
    expect(Object.keys(SEITHER_ORT).sort()).toEqual(Object.keys(SEITHER_GEBAUT).sort()); const app = readFileSync('src/legacy/App.jsx', 'utf8')
    for (const [id, o] of Object.entries(SEITHER_ORT)) expect(app.includes(`view==="${o.view}"`) || app.includes(`"${o.view}"`), id).toBe(true)
    expect(seitherOrt('haus:element:zeit.quer', () => true)).toMatchObject({ view: 'zwilling_regler' }); expect(seitherOrt('haus:element:zeit.quer', () => false)).toBeNull(); expect(seitherOrt('gibt.es.nicht', () => true)).toBeNull()
  })
})
