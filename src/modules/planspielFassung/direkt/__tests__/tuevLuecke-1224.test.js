import { describe, it, expect } from 'vitest'
import { mitTuevLuecke } from '../faelle/tuevLuecke.js'
const J = Date.parse('2026-12-24T08:00:00Z'), vor = (h) => new Date(J - h * 3600000).toISOString()
const stand = (z, tuev = '2026-12-18') => ({ weeks: [], fuhrpark: { fahrzeuge: [{ id: 'f1', tuevBis: tuev }, { id: 'f2', tuevBis: '2027-12-01' }], zuordnungen: z } })
const alt = (mehr) => ({ id: 'z1', fahrzeugId: 'f1', mitarbeiterId: 'p1', von: vor(900), bis: vor(1), ...mehr }), neu = (mehr) => ({ id: 'z2', fahrzeugId: 'f2', mitarbeiterId: 'p1', von: vor(1), bis: null, ...mehr })
const haelt = (s) => mitTuevLuecke(s, J).fuhrpark.zuordnungen.filter((z) => !z.bis).map((z) => z.id)
describe('Fahrzeug ohne TÜV zurückgegeben, kein anderes', () => {
  it('nach « Rückgängig »: das neue ist wieder weg, für die Rechnung fehlt das Fahrzeug weiter', () => { const s = stand([alt(), neu({ bis: vor(0.5) })]), kopie = JSON.stringify(s); expect(haelt(s)).toEqual(['z1']); expect(JSON.stringify(s)).toBe(kopie) })
  it('ein anderes Fahrzeug, ein gültiger TÜV, mehr als sieben Tage, oder schon bei jemand anderem: derselbe Stand, dasselbe Objekt', () => {
    for (const s of [stand([alt(), neu()]), stand([alt()], '2027-01-10'), stand([alt({ bis: vor(24 * 8) })]), stand([alt(), alt({ id: 'z3', mitarbeiterId: 'p2', von: vor(1), bis: null })]), { weeks: [] }, null]) expect(mitTuevLuecke(s, J)).toBe(s)
  })
})
