// JUMEAU-2 (ZEITFILM-1225) : ce que l'app a convenu ou constaté, pour les pistes du film. Tout est inventé.
import { describe, it, expect } from 'vitest'
import { filmFakten } from '../kern/film.js'
import { berlinMinuten, plusTage } from '../../../v2/kern/zeit.js'
const O = { person: (id, n) => ['a', 'b', 'c'].indexOf(id ?? n), ort: (n) => ['Nord', 'Süd'].indexOf(n), fahrzeug: (id) => (id === 'F1' ? 205 : -1), minuten: berlinMinuten, plusTage, tage: ['2026-12-20', '2027-01-03'], einsaetze: (w) => w, gehoert: (z, e) => !z.maId || z.maId === e.maId }
const fg = (x) => ({ datum: '2026-12-31', baustelle: 'Nord', status: 'Bestätigt', uhrzeit: '22:00', abfahrtZeit: '20:30', fahrer: { maId: 'a' }, mitfahrer: [{ maId: 'b' }, { maId: 'zz' }], fahrzeugId: 'F1', ...x })
describe('Z_kern.film', () => {
  it('une Fahrgemeinschaft confirmée donne son départ, son équipage et son véhicule ; la même inscrite à la main ne compte pas deux fois', () => {
    const r = filmFakten({ fgs: [fg(), fg({ status: 'Vorschlag', fahrer: { maId: 'c' } }), fg({ datum: '2026-11-01' })], hand: [{ datum: '2026-12-31', zielOrt: 'Nord', fahrerId: 'a', abfahrtZeit: '20:00' }, { datum: '2026-12-30', baustelle: 'Süd', fahrerId: 'c', mitfahrer: [] }], ist: {}, weeks: [] }, O)
    expect(r.fahrten).toEqual([{ tag: '2026-12-30', b: 1, fahrer: 2, mit: [], ab: null, beginn: null, fzi: -1 }, { tag: '2026-12-31', b: 0, fahrer: 0, mit: [1], ab: berlinMinuten('2026-12-31', '20:30'), beginn: berlinMinuten('2026-12-31', '22:00'), fzi: 205 }]); expect(r.nichtGelesen).toEqual([])
    expect(filmFakten({ fgs: [fg({ abfahrtTageVorher: 1 })], hand: [], ist: {}, weeks: [] }, O).fahrten[0].ab).toBe(berlinMinuten('2026-12-30', '20:30'))
  })
  it('seule une heure validée est « gemessen » ; la nuit finit le lendemain ; non lu se dit', () => {
    const w = [[{ e: { id: '1', maId: 'a', baustelle: 'Nord' }, datum: '2026-12-31' }, { e: { id: '2', maId: 'b', baustelle: 'Nord' }, datum: '2026-12-31' }, { e: { id: '3', maId: 'c', baustelle: 'Süd', von: '00:00' }, datum: '2026-12-31' }, { e: { id: '4', maId: 'c', baustelle: 'Süd' }, datum: '2026-12-30' }]]
    expect(filmFakten({ fgs: [], hand: [], weeks: w, ist: { 1: { von: '22:10', bis: '06:20', st: 'ok' }, 2: { von: '22:00', bis: '06:00', st: 'offen' }, 3: { von: '23:50', bis: '06:00', st: 'ok' }, 4: { von: '08:00', bis: '09:00', st: 'ok', maId: 'a' } } }, O).ist).toEqual([{ p: 2, b: 1, von: berlinMinuten('2026-12-30', '23:50'), bis: berlinMinuten('2026-12-31', '06:00') }, { p: 0, b: 0, von: berlinMinuten('2026-12-31', '22:10'), bis: berlinMinuten('2027-01-01', '06:20') }])
    expect(filmFakten({ fgs: null, hand: null, ist: null, weeks: w }, O)).toEqual({ fahrten: [], ist: [], nichtGelesen: ['Fahrgemeinschaften', 'Fahrten', 'Ist-Zeiten'] })
  })
})
