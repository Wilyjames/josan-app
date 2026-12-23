import { describe, expect, it } from 'vitest'
import { antrag } from '../faelle/nachlauf.js'

// 23.12. : « Antrag offen » disait les heures de la personne (22,5) à côté d'un Weg qui en sauve 45 (les équipes arrêtées). Maintenant : le nombre du Rechenkern.
const fall = (kern) => antrag({
  K: { heute: '2026-12-23', BAU: { antraege: { m: { objekte: [{ id: 'abwesenheit:a1', zustand: 'offen', stunden: 22.5, frist: '23.12.2026' }] } } } },
  FW: { kernR: () => ({ optionen: [], ...kern }), std: (min) => (min == null ? null : Math.round(min / 6) / 10), fakten: () => [], bauId: (x) => x, maName: () => 'Alba Testmann', de: (x) => x, iso: (x) => x, ablaufKat: () => null, folgenVon: () => [], startF: () => null, optVon: () => [], ohneO: () => null, ge: () => [], kandidaten: () => null },
  H: { personAusObj: () => 'p1', personAus: () => 'p1', imPlan: () => ['w|0|3'], nachFrist: (l) => l, tagVon: () => '2026-12-24', ab: '2026-12-24', bis: '2026-12-27', gemeldet: () => [] },
})
describe('Antrag offen', () => {
  it('nennt die Stunden der Schichten, nicht die der Person', () => expect(fall({ gelesen: true, summe: { minuten: 2700 } }).stunden).toBe(45))
  it('rechnet der Kern nicht oder findet er nichts, bleiben es die Stunden der Person; nie eine falsche 0', () => {
    for (const k of [{ gelesen: false, summe: null }, { gelesen: true, summe: { minuten: 0 } }]) expect(fall(k).stunden).toBe(22.5)
  })
})
