import { describe, it, expect } from 'vitest'
import { teil } from '../teile/motoren3.js'
import { teil as m1 } from '../teile/motoren.js'
import { teil as m2 } from '../teile/motoren2.js'
import { geber, spiele } from './_motorenwelt.js'
describe('direkt · motoren3 (Selbst, und die neun zusammen)', () => {
  it('MOTOREN trägt die neun Motoren in ihrer Reihenfolge, mit Tag, Woche und Uhr der Lesung', async () => {
    const { K, schlecht } = await spiele([teil, m2, m1]); expect(schlecht).toEqual([]); expect(K.MOTOREN).toMatchObject({ stand: '2027-01-05T09:00:00.000Z', heute: '2027-01-05', kw: 'KW 1' }); expect(K.MOTOREN.motoren.map((m) => m.id)).toEqual(['ziel', 'geht', 'folgen', 'plan', 'halt', 'kommt', 'kosten', 'gelernt', 'selbst']); expect(JSON.stringify(K.MOTOREN)).not.toMatch(/undefined|NaN|\[object/)
  })
  it('zählt je Bereich, und Lohn bleibt gezählt, aber nie genannt', async () => {
    const { K } = await spiele([teil, m2, m1]), a = K.MOTSELBST.ergebnis; expect(a.bereiche[0]).toMatchObject({ id: 'planung', name: 'Planung', aktionen: 2, machtSelbst: 1, lohnGeschlossen: 1, getan28: 2, versuche28: 3 }); expect(JSON.stringify(a)).not.toMatch(/Geheim/); expect(a.regeln).toEqual([{ bereich: 'alles', stufe: 4, wort: 'S4', seit: '01.01.2027', grund: null }]); expect(a.durchgang).toMatchObject({ letzter: null, naechster: null, vorschlaege: [{ titel: 'X', zahl: 2 }] }); expect(a.jeProfil[0].personen).toBe(2)
  })
  it('ohne Lesung: gesagt, nicht null Versuche', async () => {
    const { K, schlecht } = await spiele([teil, m2, m1], { AUTO: null, MOTLES: { ...geber().MOTLES, selbst: null } }); expect(schlecht).toEqual([]); expect(K.MOTSELBST.ergebnis.nichtGelesen).toHaveLength(3); expect(K.MOTSELBST.ergebnis.bereiche[0].versuche28).toBe(null)
  })
})
