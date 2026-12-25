// JUMEAU-2 25.12 : die verlorenen Stunden je Abteilung, in der kurzen Form der Stadt
import { describe, it, expect } from 'vitest'
import { stundenWo } from '../pruefung/stundenWo.js'
import { probeStand } from '../../../planspiel1215/host/plan1222/stunde/_probe.js'
import { FUNKTION_ABTEILUNG } from '../../../tagesbericht/zwillingLernenKomplett.js'
const punkt = (id, funktion, schichten) => ({ id, name: `Ablauf ${id}`, ablauf: id, schritt: { nr: 2, titel: 'Nachweis holen', funktion, profile: [] }, frist: { tag: '2026-12-20' }, stunden: { schichten } })
const summe = (l) => Math.round(l.reduce((n, x) => n + x.stunden, 0) * 100) / 100
describe('stundenWo', () => {
  it('jede Zeile summiert sich zur Abteilung, alle Abteilungen zu „Verloren“', () => {
    const s = probeStand(), l = stundenWo(s, { abl: { punkte: [punkt('b', 'verwaltung', ['s05'])] }, funktionen: FUNKTION_ABTEILUNG, namen: { verwaltung: 'Verwaltung' } })
    expect(summe(l)).toBe(s.summe.verlust); for (const a of l) expect(summe(a.wo), a.name).toBe(a.stunden)
    const v = l.find((x) => x.name === 'Verwaltung'); expect(v.profil).toBe('verwaltung'); expect(v.wo[0]).toEqual({ text: 'Ablauf b: Nachweis holen', stunden: 8, laeuft: true })
  })
  it('Stunden nicht gelesen: null, nie eine leere Liste ; Abläufe nicht gelesen: gesagt', () => {
    expect(stundenWo({ summe: { verlust: null } })).toBeNull(); expect(stundenWo(null)).toBeNull()
    expect(stundenWo(probeStand(), {}).flatMap((a) => a.wo.map((x) => x.text))).toContain('Abläufe nicht gelesen')
  })
})
