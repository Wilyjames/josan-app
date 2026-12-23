// A8 : une cause, une ligne. Vrais modèles de l'app, données inventées.
import { describe, expect, it } from 'vitest'
import { modell as statistiker } from '../../../planspiel1215/lesen/innen/modell1222/domaenen/statistiker.js'
import { modell as signale } from '../../../planspiel1215/lesen/innen/modell1222/domaenen/signale.js'
import { buendeln } from '../form/buendeln.js'
import { ding } from '../form/ding.js'

const kosten = [...Array.from({ length: 80 }, (_, i) => ({ id: 'k' + i, bezeichnung: 'Werkzeug ' + i, betrag: 10.5 + i, datum: '2027-01-04', vorschlag: null, ziel: 'alle' })), { id: 'x1', bezeichnung: 'Miete', betrag: 5, datum: '2027-01-04', vorschlag: null, ziel: 'fehlt' }]
const meldung = (id, typ, tag, mehr = {}) => ({ id, typ, titel: 'Hinweis', created_at: `${tag}T08:00:00Z`, ziel: { view: 'plan' }, an: 'dispo:einsatzleiter', ...mehr })
describe('buendeln', () => {
  it('80 gleiche Kosten sind eine Zeile, die sich öffnet; eine andere Ursache bleibt eigen; kein Betrag im Kopf', () => {
    const o = statistiker({ gelesen: { kostenOffen: kosten, ergebnisse: [], befunde: [] }, heute: '2027-01-05', profil: 'chefin', rechte: ['plan', 'statzuord'] }).objekte; expect(o).toHaveLength(81)
    const b = buendeln(o, 'statistiker'); expect(b).toHaveLength(2); const g = b.find((x) => x.mitglieder)
    expect(g).toMatchObject({ name: '80 Kosten ohne Baustelle', grund: 'Vorschlag: auf alle Baustellen verteilen', zustand: 'offen' }); expect(g.auch).toHaveLength(80); expect(g.mitglieder[0][1]).toMatch(/€/); expect(`${g.name}${g.grund}${JSON.stringify(g.fuenf)}`).not.toMatch(/€/)
    const d = ding(g, 'statistiker', (x) => x); expect(d.m).toHaveLength(80); expect(d.m[0]).toHaveLength(3); expect(buendeln(o, 'finanzen')).toHaveLength(81)
  })
  it('gleiche Meldungen einer Stufe sind eine Zeile; ohne Frist steht, warum', () => {
    const M = [meldung('a', 'baustellen_hinweis', '2027-01-02'), meldung('b', 'baustellen_hinweis', '2027-01-04'), meldung('c', 'anderer_hinweis', '2027-01-04', { titel: 'Etwas anderes' })]
    const o = signale({ gelesen: { meldungen: M, baustellen: [], mitarbeiter: [] }, heute: '2027-01-05', profil: 'chefin', rechte: ['plan', 'statzuord'] }).objekte; expect(o).toHaveLength(3)
    const b = buendeln(o, 'signale'); expect(b).toHaveLength(2); for (const x of b) expect(x.grund).toMatch(/keine Frist festgelegt\.$/)
    const g = b.find((x) => x.mitglieder); expect(g.name).toBe('2 × Baustellen-Hinweis'); expect(g.grund).toMatch(/^Die älteste ist seit 3 Tagen offen\. /); expect(g.auch.sort()).toEqual(['signal:a', 'signal:b'])
  })
  it('verschiedene Stufen und verschiedene Zustände werden nie vermischt', () => {
    const x = (id, stufe, zustand) => ({ id: 'signal:' + id, name: 'T – Ort ' + id, stufe, zustand, frist: '01.02.2027', grund: 'g', gesten: [], links: ['baustelle:' + id], verantwortlich: 'W' + id })
    const b = buendeln([x(1, 'heute', 'offen'), x(2, 'heute', 'offen'), x(3, 'ueberfaellig', 'blockiert')], 'signale'); expect(b.map((q) => q.name)).toEqual(['2 × T', 'T – Ort 3']); expect(b[0]).toMatchObject({ links: ['baustelle:1', 'baustelle:2'], verantwortlich: 'W1, W2', mitglieder: [['Ort 1', 'g', '01.02.2027', 'signal:1'], ['Ort 2', 'g', '01.02.2027', 'signal:2']] })
  })
})
