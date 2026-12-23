// Une seule mémoire : Josan lit celle de la ville. Données INVENTÉES.
import { describe, it, expect } from 'vitest'
import { erfahrungSatz, entschiedenAntwort } from '../gedaechtnis.js'
import { antwortAus } from '../antwort.js'
import { frageLesen } from '../frage.js'
import { teileFuer } from '../lesung.js'
import { alleTeile } from '../../direkt/lauf.js'

const E = { tage: 14, wahlen: [
  { titel: 'Ersatz eingeteilt', stand: 'übernommen', um: '2026-12-20T09:00:00Z', von: 'einsatzleiter', baustelle: 'Musterstadt', grund: { t: 'kürzeste Anfahrt' }, wirkung: 'Verlust vorher 12 Std., danach 4 Std.' },
  { titel: 'Fahrzeug gewechselt', stand: 'übernommen', um: '2026-12-21T09:00:00Z', grund: { t: null, zu: 'persönlich' }, wirkung: null },
  { titel: 'Haus gebucht', stand: 'übernommen', um: '2026-12-19T09:00:00Z', grund: null, wirkung: 'gleich', zurueck: { um: '2026-12-19T12:00:00Z', grund: { t: 'Haus voll' } } }], nichtGelesen: [{ was: 'Antworten auf Schichten', weil: 'nicht gelesen' }] }
describe('ein Gedächtnis', () => {
  it('ce qui a été décidé, pourquoi, et ce qui en est sorti ; sans mesure : « noch nicht gemessen », jamais un effet inventé', async () => {
    const q = frageLesen('Was haben wir entschieden, und was wurde daraus?'); expect(q).toEqual({ art: 'entschieden' }); for (const t of ['Was wurde zuletzt entschieden?', 'Was ist aus unseren Entscheidungen geworden?']) expect([t, frageLesen(t)]).toEqual([t, { art: 'entschieden' }])
    const f = await antwortAus(q, { D1: {}, D2: null, entschieden: E, nichtGelesen: [] }, null, { heute: '2026-12-22' }), k = f.saetze.filter((s) => s.karte).map((s) => s.karte)
    expect(f.saetze[0].text).toBe('3 Entscheidungen in den letzten 14 Tagen: 1 mit gemessenem Ergebnis, 1 zurückgenommen.'); expect(k.map((x) => x.name)).toEqual(['Fahrzeug gewechselt', 'Ersatz eingeteilt', 'Haus gebucht'])
    expect(k[0].zeile).toMatch(/Grund: geschützt \(persönlich\)\.\nErgebnis: noch nicht gemessen\./); expect(k[1].zeile).toContain('Ergebnis: Verlust vorher 12 Std., danach 4 Std.'); expect(k[2]).toMatchObject({ pastille: 'zurückgenommen' }); expect(k[2].zeile).not.toMatch(/Ergebnis/); expect(f.saetze.at(-1).text).toBe('Antworten auf Schichten: nicht gelesen.')
  })
  it('pas lu ≠ aucune décision', () => { expect(entschiedenAntwort(null).kopf).toMatch(/nicht gelesen/); expect(entschiedenAntwort({ tage: 14, wahlen: null }).kopf).toMatch(/nicht gelesen/); expect(entschiedenAntwort({ tage: 14, wahlen: [] }).kopf).toBe('In den letzten 14 Tagen ist keine Entscheidung festgehalten.') })
  it('personne connue : une phrase ; inconnue ou pas lue : rien', () => { expect(erfahrungSatz(null, 1)).toBe(null); expect(erfahrungSatz({ p: {} }, 1)).toBe(null); expect(erfahrungSatz({ p: { 1: { n: 8, zu: 6, g8: [3, 8, 2, 0, 0, 0], dw: [0, 0, 0] } } }, 1)).toBe('hat in den letzten 3 Wochen 2 von 8 Schichten abgelehnt') })
  it('la lecture prend les deux Teile de la ville', async () => { const l = teileFuer((await alleTeile()).teile).flatMap((t) => t.liefert); expect(l).toContain('Z_ged'); expect(l).toContain('ENTSCHIEDEN') })
})
