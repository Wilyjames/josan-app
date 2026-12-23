// Les Fälle réunis : ordre, gare, pont, liens vers ce qui existe, options jamais muettes.
import { describe, it, expect } from 'vitest'
import { kontextNeu } from '../kontext.js'
import { teilFehler } from '../lauf.js'
import { teil, ordnenFaelle, LAGE } from '../teile/faelle.js'
const da = new Set(['schicht:0-1', 'fahrzeug:1'])
describe('planspielFassung · direkt · Fälle zusammen', () => {
  it('hat die Form des Vertrags und 25 Sorten', () => { expect(teilFehler(teil)).toEqual([]); expect(LAGE.size).toBe(25) })
  it('ordnet nach Sorte, nummeriert, gibt Bahnhof und Brücke', () => {
    const r = ordnenFaelle([{ id: 'c', sorte: 'Lohn' }, { id: 'x', sorte: 'Neue Sorte' }, { id: 'a', sorte: 'Niemand eingeteilt' }], { da }); expect(r.map((f) => [f.rang, f.id, f.bahnhof, f.bruecke])).toEqual([[1, 'a', 'g2', 'bed.person_regel'], [2, 'c', 'g6', null], [3, 'x', null, null]])
  })
  it('zeigt nur auf Dinge, die es gibt', () => { const [f] = ordnenFaelle([{ sorte: 'Rechnung fehlt', objekt: 'ergebnis:weg', objekte: ['weg', 'fahrzeug:1', 'aufgabe:9', null] }], { da }); expect(f.objekt).toBe('fahrzeug:1'); expect(f.objekte).toEqual(['fahrzeug:1', 'aufgabe:9']) })
  it('eine Option hat immer Titel und Satz, aus ihren eigenen Schritten', () => {
    const [f] = ordnenFaelle([{ sorte: 'Unterkunft', optionen: [{ gerettet: 12.5, sicher: 4, schritte: [{ personen: [{ personId: 'a' }], fahrzeug: 'Bus' }] }, { warum: ['Grund'] }] }], { da })
    expect(f.optionen.map((o) => [o.titel, o.satz])).toEqual([['1 Person springt ein, 1 Fahrzeug kommt dazu', '12,5 Std. gerettet, davon 4 Std. sicher und 8,5 Std. noch zu bestätigen.'], ['Neu einteilen', 'Grund']])
  })
  it('verändert die Eingabe nicht und macht aus undefined ein null', () => { const e = { sorte: 'Lohn', person: undefined, optionen: [{ warum: [] }] }, [f] = ordnenFaelle([e], { da }); expect(f.person).toBeNull(); expect(e.optionen[0]).toEqual({ warum: [] }) })
  it('der Teil nimmt beide Hälften, den Träger des Vorgangs und nennt, was nicht gelesen ist', async () => {
    const K = kontextNeu({ jetzt: Date.UTC(2026, 11, 31, 9) }), w = { FAELLE_A: [{ id: 'a', sorte: 'Zusage fehlt' }], FAELLE_B: { faelle: [{ id: 'b', sorte: 'Panne oder Schaden', seit: '2026-12-01T08:00:00.000Z', ablauf: { vorgang: 'v1' } }], nichtGelesen: [{ sorte: 'rechnung', grund: 'x' }] }, FW: { de: (t) => String(t).slice(0, 10) }, BAU: { a: { m: { objekte: [{ id: 'fahrzeug:1' }] } }, b: {} }, ABL: { punkte: [{ id: 'v1', traeger: { name: 'Leitung', text: 't', id: 1 } }] } }
    for (const [k, v] of Object.entries(w)) K.werte.set(k, v)
    const { FAELLE: r } = await teil.rechne(K); expect(r).toMatchObject({ heute: '2026-12-31', kw: 'KW 53', anzahl: 2, nichtGelesen: [{ sorte: 'rechnung' }] }); expect(r.faelle[1]).toMatchObject({ rang: 2, seitDe: '2026-12-01', ablauf: { traeger: { name: 'Leitung', text: 't' } } })
  })
})
