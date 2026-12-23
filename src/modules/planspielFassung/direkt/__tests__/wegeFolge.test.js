// L'ordre des Wege : la même règle dans les deux formes du calcul ; clé éteinte, l'ordre du moteur exactement.
import { describe, expect, it } from 'vitest'
import { huerdeVon, wegeOrdnen } from '../wegeFolge.js'
import { ordnenFaelle } from '../teile/faelle.js'
const P = (x) => ({ sicher: true, unterkunft: 'Bett frei', ...x }), K = (rang, gerettet, x = {}, s = {}) => ({ rang, gerettet, fahrzeugeBis: '28.12.2026', titel: 'x', satz: 'y', schritte: [{ text: 'a', personen: [P(x)], fahrzeug: null, ...s }] })
describe('wegeFolge', () => {
  it('l’obstacle, dans les deux formes', () => {
    expect([K(1, 8), K(1, 8, { sicher: false }), K(1, 8, { sicher: false, unterkunft: 'kein Bett frei: Unterkunft suchen' }), K(1, 0)].map((o) => huerdeVon(o))).toEqual([0, 1, 2, 3])
    const E = (...schritte) => huerdeVon({ gerettet: 8, fahrzeugeBis: null, schritte })
    expect([E({ text: 'Mia einteilen', zuBestaetigen: [] }), E({ text: 'Mia einteilen', zuBestaetigen: ['Zusage'] }), E({ text: 'Mia einteilen', zuBestaetigen: ['Zusage'] }, { text: 'Bett suchen für Mia' })]).toEqual([0, 1, 2])
    expect([huerdeVon({ schritte: [] }), huerdeVon(null)]).toEqual([0, 0])
  })
  it('cas de véhicule : un Weg du moteur sans véhicule passe en dernier ; un véhicule dit dans le texte ne compte pas contre lui', () => {
    expect([huerdeVon(K(1, 8), 'TÜV abgelaufen'), huerdeVon(K(1, 8, {}, { fahrzeug: { name: 'B-JO 1' } }), 'TÜV abgelaufen'), huerdeVon({ schritte: [{ text: 'B-JO 1 zuordnen' }] }, 'Fahrzeug benötigt')]).toEqual([3, 0, 0])
  })
  it('sans obstacle d’abord, puis les heures, puis l’ordre du moteur ; `rang` ne bouge pas', () => {
    const l = [K(1, 45, { unterkunft: 'kein Bett frei: Unterkunft suchen' }), K(2, 30, { sicher: false }), K(3, 8), K(4, 8)]
    expect(wegeOrdnen(l).map((o) => o.rang)).toEqual([3, 4, 2, 1]); expect(l.map((o) => o.rang)).toEqual([1, 2, 3, 4])
    const f = [{ id: 'a', sorte: 'Stelle unbesetzt', objekte: [], optionen: l }], da = new Set()
    expect(ordnenFaelle(f, { da })[0].optionen.map((o) => o.rang)).toEqual([1, 2, 3, 4])
    expect(ordnenFaelle(f, { da, folge: true })[0].optionen.map((o) => o.rang)).toEqual([3, 4, 2, 1])
  })
})
