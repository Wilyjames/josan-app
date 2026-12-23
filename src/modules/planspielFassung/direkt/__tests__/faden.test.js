// Teil « faden » : je Sorte ein Beispiel nach Regel (die meisten Verbindungen), nie von Hand gewählt. Monde inventé.
import { describe, it, expect } from 'vitest'
import { graphBauen } from '../../../planspiel1215/host/plan1222/dinge/graph.js'
import { probeWelt } from '../../../planspiel1215/host/plan1222/dinge/_probe.js'
import { teil, fadenArten } from '../teile/faden.js'
import { kontextNeu } from '../kontext.js'
describe('Teil faden', () => {
  it('zählt jede Sorte und wählt das am stärksten verbundene Ding, unabhängig von der Reihenfolge', () => {
    const g = graphBauen(probeWelt()), a = fadenArten(g), um = fadenArten({ ...g, dinge: new Map([...g.dinge].reverse()) }); expect(um).toMatchObject(a)
    expect(Object.values(a).reduce((n, x) => n + x.zahl, 0)).toBe(g.dinge.size); for (const [art, x] of Object.entries(a)) if (x.bsp) { const n = g.nachbarn.get(x.bsp).size; for (const d of g.dinge.values()) if (d.art === art) expect(g.nachbarn.get(d.id).size).toBeLessThanOrEqual(n) }
  })
  it('liefert die Modelle und je Beispiel seine Abhängigkeiten und sein Licht', async () => {
    const K = kontextNeu({}); K.werte.set('GRAPH', graphBauen(probeWelt())); const r = await teil.rechne(K)
    expect(r.FADEN.je.fahrzeug.abhaengig).toEqual(r.AB.abhaengigkeitenVon(K.GRAPH, r.FADEN.arten.fahrzeug.bsp)); expect(r.FADEN.je.schicht.licht).toEqual(r.GR.anleuchten(K.GRAPH, r.FADEN.arten.schicht.bsp)); expect(r.FADEN.konflikte).toBeGreaterThan(0)
  })
  it('eine leere Woche: kein Beispiel, kein Fehler', async () => { const K = kontextNeu({}); K.werte.set('GRAPH', graphBauen({})); expect((await teil.rechne(K)).FADEN).toEqual({ arten: {}, je: {}, konflikte: 0 }) })
})
