// Was die Seite für „Wer trägt was?“ braucht: Last mit Übernahme und Rückkehr, Träger zurück am, die Schalter der sieben Verbindungen. Erfundene Daten.
import { describe, it, expect } from 'vitest'
import { funktionZurueck } from '../teile/profil.js'
import { schluesselBauen } from '../bauer/einst.js'
import { lastJeProfil } from '../../../planspiel1215/host/plan1222/profile/zeilen.js'

describe('Träger zurück', () => {
  it('nur wenn alle Träger fehlen ; das früheste Ende, nie ein Grund', () => {
    const da = { name: 'A', abwesend: false }, weg = (bis) => ({ name: 'B', abwesend: true, bis, grund: 'geheim' })
    expect(funktionZurueck({ titular: [da, weg('31.12.2026')] })).toBe(null); expect(funktionZurueck({ titular: null })).toBe(null); expect(funktionZurueck(null)).toBe(null)
    expect(funktionZurueck({ titular: [weg('02.01.2027'), weg('31.12.2026')] })).toEqual({ bis: '31.12.2026' }); expect(funktionZurueck({ titular: [weg(null)] })).toEqual({ bis: null })
  })
})

describe('Schalter der sieben Verbindungen', () => {
  it('nennt jeden, auch den, der fehlt', () => {
    const a = schluesselBauen({ 'zwilling:ein_zustand_1213': 'an', 'zwilling:regler_1213': 'aus' }).anschluss
    expect(a).toHaveLength(7); expect(Object.fromEntries(a)).toMatchObject({ 'zwilling:ein_zustand_1213': 'an', 'zwilling:regler_1213': 'aus', 'zwilling:alle_sinne_1213': null })
  })
  it('ohne gelesene Schalter: nichts', () => { expect(schluesselBauen(null)).toBe(null) })
})

describe('Last eines Profils, wenn jemand fehlt', () => {
  const zeilen = [1, 2, 3].map((n) => ({ id: 'z' + n, v: ['fuhrpark'], m: 'fuhrpark', d: 'res', art: 'aktion', e: 'Zeile ' + n, b: '' }))
  it('seine Zeilen gehen zur Vertretung und kommen zurück', () => {
    const da = lastJeProfil(zeilen, { fuhrpark: { abwesend: false, vertretung: 'kraftstoff' }, kraftstoff: { abwesend: false } }), weg = lastJeProfil(zeilen, { fuhrpark: { abwesend: true, vertretung: 'kraftstoff', bis: '31.12.2026' }, kraftstoff: { abwesend: false } })
    expect(da.fuhrpark.heute).toBe(3); expect(da.kraftstoff.uebernommen).toBe(0); expect(weg.fuhrpark).toMatchObject({ abgegeben: 3, heute: 0, an: 'kraftstoff', bis: '31.12.2026', stand: 'abwesend' }); expect(weg.kraftstoff).toMatchObject({ uebernommen: 3, von: ['fuhrpark'] })
  })
})
