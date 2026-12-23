import { describe, it, expect } from 'vitest'
import { teil } from '../teile/motoren3.js'
import { teil as m1 } from '../teile/motoren.js'
import { teil as m2 } from '../teile/motoren2.js'
import { motorModell } from '../../../planspiel1215/host/plan1222/motor/modell.js'
import { restForm } from '../form/rest.js'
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
  it('Einsatzleiter: der echte Motor ohne Rechte rechnet zu Ende und sagt, was fehlt', async () => {
    const MOTM = motorModell({}, { jetzt: 1, profil: 'einsatzleiter' }), { K, schlecht } = await spiele([teil, m2, m1], { MOTM, AUTO: null }, { profil: 'einsatzleiter' }); expect(schlecht).toEqual([]); const a = K.MOTSELBST.ergebnis
    expect(a).toMatchObject({ stufen: [], bereiche: [], durchgang: { getanImLauf: null, schlaegtVor: null } }); expect(a.nichtGelesen).toEqual(expect.arrayContaining(['Stufen der Aktionen: nicht gelesen', 'Vorschläge des Zwillings: nicht gelesen'])); expect(K.MOTOREN.motoren).toHaveLength(9)
  })
  it('fehlt eine Lieferung (jede einzeln, dann alle), bleiben neun Motoren, und die Seite baut sich', async () => {
    const alle = [m1, m2, teil].flatMap((t) => t.gern)
    for (const ohne of [...new Set(alle)].map((w) => [w]).concat([alle])) {
      const { K, schlecht } = await spiele([teil, m2, m1], {}, { ohne }); expect([ohne, schlecht]).toEqual([ohne, []]); expect(K.MOTOREN.motoren).toHaveLength(9)
      const D2 = restForm({ D1: { bs: [{ n: 'Nord' }], ma: [], o: [], bahn: [], h: {} }, KENN: {}, mitarbeiter: [], heute: K.heute, kw: 'KW 1', jetzt: K.jetzt, BAU: K.werte.get('BAU') || null, MOTOREN: K.MOTOREN }), kaputt = D2.ng.filter(([t]) => /^motor/.test(t)); expect([ohne, kaputt.filter(([t]) => !(t === 'motor selbst' && ohne.includes('MOTM')) && !(t === 'motor kommt' && ohne.includes('BAU')))]).toEqual([ohne, []])
      if (ohne.length === 1 && !['Q', 'ST', 'PROFIL15', 'KRISEECHT', 'MOTM', 'EIN'].includes(ohne[0])) expect([ohne, JSON.stringify(K.MOTOREN)]).toEqual([ohne, expect.stringMatching(/nicht gelesen/)])
    }
  })
})
