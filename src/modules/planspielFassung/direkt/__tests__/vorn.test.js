import { describe, it, expect } from 'vitest'
import { ordnen } from '../lauf.js'
import { vorn, ersterStand } from '../vorn.js'
const T = (name, braucht, liefert) => ({ name, braucht, liefert, tabellen: [], rechne: async () => ({}) })
const teile = [T('bau', ['Q'], ['BAU']), T('einzel', ['Q'], ['EINZEL']), T('eingang', ['kurz'], ['EIN']), T('graph', ['AS', 'Q'], ['GRAPH', 'STUNDE']), T('appstand', [], ['AS']), T('namen', ['ST'], ['kurz']), T('quellen', [], ['Q', 'ST'])]
describe('planspielFassung · direkt · vorn', () => {
  it('die Karte zuerst, der Bedarf davor, niemand fehlt', () => {
    const { folge, fehler } = ordnen(vorn(teile)); expect(fehler).toEqual([]); expect(folge.map((t) => t.name)).toEqual(['quellen', 'appstand', 'graph', 'namen', 'eingang', 'bau', 'einzel'])
    expect(ordnen(teile).folge.findIndex((t) => t.name === 'graph')).toBeGreaterThan(2)
  })
  it('ersterStand nennt genau diese Teile; ein noch fehlender Lieferant stört nicht', () => {
    expect([...ersterStand(teile)].sort()).toEqual(['appstand', 'eingang', 'graph', 'namen', 'quellen']); expect([...ersterStand(teile.slice(5))].sort()).toEqual(['namen', 'quellen'])
  })
})
