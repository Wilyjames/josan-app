import { describe, it, expect } from 'vitest'
import { teil, fristenAus, kostenWarum, verlaesslich } from '../teile/motoren2.js'
import { geber, spiele } from './_motorenwelt.js'
const e = (K, id) => K.MOTTEIL2[id].ergebnis, h = (K, k) => e(K, 'kommt').horizonte.find((x) => x.key === k)
const kette = (n) => Array.from({ length: n }, (_, i) => ({ montag: new Date(Date.UTC(2027, 0, 4 - 7 * (n - i))).toISOString().slice(0, 10), glied: 1, stunden: 100 + i }))
describe('direkt · motoren2 (Kommt, Kosten, Gelernt)', () => {
  it('die Horizonte beginnen heute und rechnen mit der Uhr der Lesung', async () => {
    const { K, schlecht } = await spiele([teil]); expect(schlecht).toEqual([]); expect(h(K, '1h')).toMatchObject({ von: '2027-01-05T09:00:00.000Z', schichten: { anzahl: 1, personen: 2 } }); expect(h(K, '1h').beginnt[0]).toEqual({ objekt: 'schicht:0-1', text: 'Nord, Di 05.01.2027, 10:30–18:30 Uhr' })
    expect(h(K, 'heute')).toMatchObject({ von: '05.01.2027', bis: '05.01.2027', fristen: 1, schichten: { anzahl: 1 } }); expect(h(K, '7')).toMatchObject({ bis: '12.01.2027', schichten: { anzahl: 2, personen: 3 } }); expect(h(K, '7').grundlage).toMatch(/^Fristen bis 12\.01\.2027; Stunden: Noch keine abgeschlossene Woche/); expect(h(K, '30')).toMatchObject({ fristen: 2, jeOrt: { einsatzleitung: 1, fuhrpark: 1 } }); expect(e(K, 'kommt').ueberfaellig).toBe(1)
  })
  it('sagt, wie oft die Stunden wirklich nachgerechnet sind', async () => {
    const m = { ...geber().MOTLES, kette: kette(4) }, { K } = await spiele([teil], { MOTLES: m }); expect(h(K, '7')).toMatchObject({ verlaesslich: 'Fristen sicher, Stunden erst 3 Mal nachgerechnet', grundlage: 'Fristen bis 12.01.2027; Stunden aus 4 gemessenen Wochen' }); expect(h(K, '90').verlaesslich).toMatch(/noch nie/)
    const g = (n) => ({ horizonte: [{ key: '7t', wert: 1, geprueft: n }] }); expect(verlaesslich([g(6), g(6)], '7t')).toBe('Fristen sicher, Stunden 6 Mal nachgerechnet'); expect(verlaesslich([g(0), g(1)], '7t')).toMatch(/nicht an jedem Bahnhof/); expect(verlaesslich(null, '7t')).toMatch(/nicht gelesen/)
  })
  it('nennt, was den Kosten fehlt, mit den Jahren aus den Daten', () => {
    const p = (luecken, arten = []) => ({ urteil: { vollstaendigkeit: { luecken } }, kosten: { arten } }), arb = { art: 'betrag_unbekannt', wort: 'Betrag unbekannt', text: 'Nord: Arbeitskosten 2026, 2027 nicht hinterlegt' }
    expect(kostenWarum({ projekte: [p([arb, { art: 'rechnung_fehlt', wort: 'Rechnung fehlt' }], [{ key: 'pauschal' }])] })).toBe('Es fehlen: die Arbeitskosten 2026, 2027 (nicht hinterlegt), die Rechnungen und Kosten, die nur pauschal umgelegt sind.'); expect(kostenWarum({ projekte: [p([{ art: 'beleg_fehlt', wort: 'Beleg fehlt' }])] })).toBe('Es fehlen: Beleg fehlt.'); expect(kostenWarum({ projekte: [] })).toBe('Es fehlt nichts.')
  })
  it('Gelernt: nur Gezähltes, Tage nach Berlin, saubere Namen', async () => {
    const { K } = await spiele([teil]), g = e(K, 'gelernt'); expect(g).toMatchObject({ vorschlaege: 3, entschieden: 1, ausgefuehrt: 0, geloest: { zahl: 3, mitteTage: 1.3 } }); expect(g.arten[0].seit).toBe('02.01.2027'); expect(g.geloest.jeArt.map((x) => x.name)).toEqual(['Frist droht', 'Erfundene regel']); expect(g.stufen).toHaveLength(6); expect(g.stufen[0].weiss).toBeTruthy(); expect(JSON.stringify(g)).not.toMatch(/39 Std|Beispiel/)
    expect(e((await spiele([teil], { MOTLES: { ...geber().MOTLES, auftraege: [{ n: 2, entschieden: 2, ausgefuehrt: 2 }], entscheidungen: 1 } })).K, 'gelernt')).toMatchObject({ satz: expect.stringMatching(/^2 Vorschläge sind ausgeführt/), entscheidungenText: '1 gemeinsame Entscheidung ist gespeichert.' })
  })
  it('nicht gelesen bleibt nicht gelesen, nie null Stück', async () => {
    const { K, schlecht } = await spiele([teil], { MOTLES: { auftraege: null, regler: null, geloest: null, entscheidungen: null, kette: null, selbst: null, grund: 'x' }, WIRT: null, BAU: {}, WO: { welt: null }, Q: {} }); expect(schlecht).toEqual([])
    expect(e(K, 'gelernt')).toMatchObject({ vorschlaege: null, ausgefuehrt: null, entscheidungenGespeichert: null, geloest: { zahl: null } }); expect(e(K, 'gelernt').nichtGelesen).toHaveLength(4); expect(e(K, 'kosten').satz).toBe('Die Kosten sind nicht gelesen.'); expect(e(K, 'kommt').ueberfaellig).toBe(null); expect(h(K, 'heute')).toMatchObject({ fristen: null, schichten: null }); expect(h(K, '7').verlaesslich).toMatch(/nicht gelesen/); expect(fristenAus({})).toEqual([])
  })
  it('sieben Tage reichen in die nächste Woche: ganz gezählt, oder nicht gelesen', async () => {
    const m = (x) => Date.parse(x) / 60000, w = { '11.01-17.01.27': [1, 2, 3].map((i) => ({ engagementId: '11.01-17.01.27|' + i, segment: { von: m('2027-01-11T07:00:00Z') + i * 1440 - 1440, bis: m('2027-01-11T15:00:00Z') + i * 1440 - 1440 }, posten: [{ anzahl: 1 }] })) }
    expect(h((await spiele([teil], {}, { wochen: w })).K, '7').schichten).toEqual({ anzahl: 4, personen: 5 })   // le 12.01. à 10:00 : deux des trois
    const { K } = await spiele([teil], { Q: { leitstand: { weeks: [{ tag: '04.01-10.01.27' }] } } }); expect(h(K, '7').schichten).toBe(null); expect(h(K, 'heute').schichten.anzahl).toBe(1); expect(e(K, 'kommt').nichtGelesen).toContain('Wochenplan der nächsten Woche: nicht gelesen')
  })
  it('Beträge nur mit dem Recht der App; die Rechnungen werden gezählt', async () => {
    const k = { titel: 'P', projektBaustellen: [], vertrag: { lv: 71234, verbraucht: 7123, quote: 77, stundenSoll: 5 }, kosten: { bekannt: 7124, arten: [{ wort: 'Sprit', betrag: 7125 }] }, erloes: { betrag: 7126 }, ergebnis: 7127, urteil: { wort: 'Defizit', satz: '7128 fehlen' }, prognose: { kosten: 7129 } }
    const W = { regeln: {}, bild: { projekte: [k], ohneProjekt: [], quellen: {}, gesamt: { lv: 71234, kosten: 7121, kostenBekannt: 7122, erloes: 7120, ergebnis: 7119, vermutet: 1, unbekannt: 1 } } }, M = { ...geber().MOTLES, rechnungen: 3 }
    for (const profil of ['teamleiter', 'einsatzleiter', 'verwaltung', '']) { const c = e((await spiele([teil], { WIRT: W, MOTLES: M }, { profil })).K, 'kosten'); expect([profil, JSON.stringify(c)]).toEqual([profil, expect.not.stringMatching(/71\d\d|77|Defizit"/)]); expect(c.projekte[0].vertrag).toMatchObject({ summe: null, verbraucht: null, stundenSoll: 5 }); expect(c.satz).toMatch(/nicht sichtbar/) }
    const c = e((await spiele([teil], { WIRT: W, MOTLES: M })).K, 'kosten'); expect(c.gesamt.vertraege).toBe(71234); expect(c.satz).toMatch(/Erfasst sind 3 Ausgangsrechnungen\./)
    for (const [n, t] of [[1, /Erfasst ist 1 Ausgangsrechnung\./], [0, /noch keine Ausgangsrechnung/], [null, /Ausgangsrechnungen sind nicht gelesen/]]) expect(e((await spiele([teil], { WIRT: W, MOTLES: { ...M, rechnungen: n } })).K, 'kosten').satz).toMatch(t)
  })
  it('ein Betrag im Text eines anderen Hauses bleibt ohne das Recht verborgen', async () => {
    const BAU = { ...geber().BAU, finanzen: { m: { objekte: [{ id: 'r', zustand: 'offen', name: 'Rechnung', grund: '1.234,56 € offen', frist: '06.01.2027' }] } } }, l = async (o) => h((await spiele([teil], { BAU }, o)).K, '7').liste.find((x) => x.objekt === 'r').grund
    expect(await l({})).toBe('1.234,56 € offen'); expect(await l({ profil: 'lnb' })).toBe('Betrag nicht sichtbar offen')
  })
})
