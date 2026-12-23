// Teil `kosten` : les entrées de coût du moteur. Données inventées, aucune base.
import { describe, it, expect } from 'vitest'
import * as W from '../kosten/kostenWelt.js'
import { teil } from '../teile/kosten.js'
import { teilFehler } from '../lauf.js'

const A = (id, km, mehr = {}) => ({ id, maId: 'm1', kmEinfach: km, baustellen: [{ baustelle: 'Probe Nord' }], status: 'ausgezahlt', transaktion: { id: 't' }, betragVorschlag: 10, beleg: { status: 'geprueft', belegBetrag: 12 }, ...mehr })
const fahrt = (l) => W.vergleichFahrt(l, { genehmigt: (s) => s === 'ausgezahlt', ortVon: (a) => a.baustellen[0].baustelle })
const welt = (mehr = {}) => ({ sicht: true, km: [['m1', 'Probe Nord', 40]], kmMatrix: [], tarif: W.tarifAus({ fahrtRegel: 'tankgeld', verbrauchL100: 7, preisEurL: 2, wegToleranzProzent: 5 }), nacht: [['Probe Nord', 55, 'gleiche Baustelle', null]], huellen: {},
  vertrag: W.vertraegeAus([{ id: 'p', titel: 'Probe', baustellen: ['Probe Nord'], preise: { 100: 41 }, budget: { gesamt: 900 }, lose: [{ positionen: [{ nr: '1', einheit: 'h', mengeLV: 5, preis: 41, kurztext: '[X] Einsatz' }] }] }], { projekte: [{ projektId: 'p', vertrag: { stundenSoll: 5, stundenIst: 2, lv: 205 }, kosten: { bekannt: 33, arten: [{ wort: 'Kraftstoff', betrag: 33 }] } }] }),
  vergleich: { fahrt: fahrt([A('a', 40)]), nacht: null }, fehlt: [], ...mehr })

describe('planspielFassung · direkt · kosten', () => {
  it('hat die Form eines Teils', () => { expect(teilFehler(teil)).toEqual([]); expect(teil.liefert).toEqual(['KOSTENWELT']) })
  it('Entfernung: der mittlere Wert je Person und Baustelle; ohne Kilometer keine Zeile', () => {
    expect(W.kmAusAnfragen([A('a', 30), A('b', 50), A('c', 41.26), A('d', null), A('e', 0), A('f', 9, { baustellen: [] }), A('g', 9, { maId: null })])).toEqual([['m1', 'Probe Nord', 41.3]]); expect(W.kmAusAnfragen(null)).toEqual([])
  })
  it('gemessene Strecke: nur wo keine eigene Fahrt bekannt ist, nie eine geratene', () => {
    const messen = (start, ort) => ({ km: 77.77, rankfaehig: ort !== 'Geraten' })
    expect(W.kmAusMatrix({ personen: [{ id: 'm1', start: 'x' }, { id: 'm2', start: 'y' }, { id: 'm3' }], orte: ['PROBE NORD', 'Geraten'], km: [['m1', 'Probe Nord', 40]], messen })).toEqual([['m2', 'PROBE NORD', 77.8]])
  })
  it('Tarif: was fehlt, bleibt null und hat einen Namen; km-Satz und Tankgeld nie zusammen; 0 % Zuschlag ist ein Wert', () => {
    expect(W.tarifAus({ fahrtRegel: 'tankgeld', verbrauchL100: 7, preisEurL: 0, wegToleranzProzent: 0 })).toMatchObject({ verbrauch: 7, preis: null, toleranz: 0, fehlt: ['Preis je Liter'] })
    expect(W.tarifAus({ fahrtRegel: 'km_satz', kmSatzEuro: 0.3, verbrauchL100: 7, preisEurL: 2 })).toMatchObject({ regel: 'km_satz', kmSatz: 0.3, preis: null, fehlt: [] })
    expect(W.tarifAus(null).fehlt).toEqual(['Regel der Fahrtkosten: nicht gelesen']); expect(W.tarifAus({ fahrtRegel: 'tankgeld', verbrauchL100: 7, preisEurL: 2, wegToleranzProzent: 0 }, { toleranzGelesen: false })).toMatchObject({ toleranz: null })
  })
  it('Schätzung gegen Ausgabe: nur Paare, mit ihrer Zahl; ohne Beleg oder ohne Schätzung wird extra gezählt', () => {
    const r = fahrt([A('a', 1), A('b', 1, { betragVorschlag: 20, beleg: { status: 'eingereicht', belegBetrag: 15 } }), A('c', 1, { beleg: { status: 'fehlt', belegBetrag: null } }), A('d', 1, { beleg: null }), A('e', 1, { beleg: { status: 'abgelehnt', belegBetrag: 99 } }), A('f', 1, { betragVorschlag: null }), A('g', 1, { status: 'abgelehnt' }), A('h', 1, { transaktion: null })])
    expect(r).toEqual({ n: 2, geschaetzt: 30, bezahlt: 27, abstand: -3, prozent: -10, ohneBeleg: 3, ohneSchaetzung: 1, je: [['Probe Nord', 2, 30, 27]] })
    expect(fahrt([])).toMatchObject({ n: 0, geschaetzt: null, bezahlt: null, prozent: null }); expect(fahrt(null)).toBe(null)
  })
  it('Nächte: das Angebot gilt nie als bezahlt; ein leeres Feld ist keine 0', () => {
    const e = (mehr) => ({ baustelle: 'Probe Nord', wahl: 'unterkunft', schritt: 'beendet', kostenEuro: 200, istUnterkunftEuro: 210, ...mehr })
    expect(W.vergleichNacht([e(), e({ istUnterkunftEuro: '  ' }), e({ istUnterkunftEuro: null }), e({ istUnterkunftEuro: 0, kostenEuro: 100 }), e({ schritt: 'gebucht' }), e({ wahl: 'fahrt' }), e({ zurueckgenommen: true })])).toMatchObject({ n: 2, geschaetzt: 300, bezahlt: 210, ohneBeleg: 2 })
  })
  it('eine Baustelle in zwei Verträgen bekommt keine Resthülle', () => {
    const v = (t, bs, ist = 2) => ({ t, bs, sollG: 5, ist }); expect(W.huellenAus([v('A', ['x', 'y']), v('B', ['y']), v('C', ['z'], null)])).toEqual({ x: { restMinuten: 180, quelle: 'Vertrag A' } })
  })
  it('derselbe Name anders geschrieben ist dieselbe Baustelle: auch dann keine Resthülle', () => {
    const v = (t, bs) => ({ t, bs, sollG: 5, ist: 2 }); expect(W.huellenAus([v('A', ['Probe Nord', 'Solo']), v('B', ['probe  nord '])])).toEqual({ Solo: { restMinuten: 180, quelle: 'Vertrag A' } }); expect(W.huellenAus([v('A', ['Probe Nord', 'probe nord'])])).toHaveProperty(['Probe Nord'])
  })
  it('eine Panne im Inneren hat einen Namen; kein Plan ist keine Panne; ohne Recht fehlen die Kosten mit Absicht', () => {
    const q = (mehr) => ({ quellen: { Projekte: true, Nachträge: true, Kosten: true, Rechnungsausgang: true, Wochenplan: true, ...mehr }, wochenFehlen: 0 })
    expect(W.wirtschaftFehlt(q())).toEqual([]); expect(W.wirtschaftFehlt(null)).toEqual([])
    const ohnePlan = q({ Wochenplan: false, Kosten: false })
    expect(W.wirtschaftFehlt(ohnePlan)).toEqual(['Wochenplan: nicht gelesen', 'Kosten der Baustellen: nicht gelesen']); expect(W.wirtschaftFehlt(ohnePlan, { plan: 'leer' })).toEqual(['Wochenplan: noch keine Woche angelegt'])
    expect(W.wirtschaftFehlt(q({ Kosten: false, Rechnungsausgang: false }), { sicht: false })).toEqual([]); expect(W.wirtschaftFehlt({ ...q(), wochenFehlen: 1 })).toEqual(['1 Woche des Wochenplans: nicht gelesen'])
  })
  it('ohne Recht auf Beträge: kein einziger Betrag geht hinaus', () => {
    const o = W.ohneBetraege(welt({ fehlt: ['Preis je Liter'] })), t = JSON.stringify(o)
    expect(o.sicht).toBe(false); for (const z of [41, 205, 900, 33, 55, 10, 12]) expect(t).not.toMatch(new RegExp(`[:,\\[]${z}[,}\\]]`)); expect(o.km).toEqual(welt().km); expect(o.vertrag[0]).toMatchObject({ sollG: 5, ist: 2 }); expect(o.fehlt).toEqual(['Beträge: für dein Profil nicht sichtbar'])
  })
  it('eine fehlende Entfernung nennt, was fehlt ; « nicht gelesen » heißt es nur, wenn eine Quelle nicht gelesen ist', () => {
    const l = W.kmLuecken({ gelesen: {}, personen: [{ id: 'm1', start: 'Ort 1' }, { id: 'm2', start: ' ' }, { id: 'fremd' }], orte: ['Probe Nord', 'Probe Süd'], adresse: (o) => (o === 'Probe Nord' ? 'Weg 1' : '') })
    expect(l).toEqual({ gelesen: true, personen: ['m2', 'fremd'], orte: ['Probe Süd'] }); expect(W.kmLuecken({ gelesen: null, personen: null, orte: [], adresse: () => '' })).toEqual({ gelesen: false, personen: [], orte: [] })
    const k = (mehr) => W.fuerKern(welt(mehr), { person: (id) => ({ m1: 'p003', m2: 'p001' })[id] ?? null, ort: (b) => ({ 'Probe Nord': 0, 'Probe Süd': 4 })[b] ?? null })
    expect(k({ kmLuecken: l }).kmLuecken).toEqual({ gelesen: true, personen: ['p001'], orte: [4] }); expect(k()).not.toHaveProperty('kmLuecken')
  })
  it('für den Kern: nur die Kennungen ändern sich; was nicht in der Stadt steht, wird gezählt', () => {
    const w = welt({ km: [['m1', 'Probe Nord', 40], ['weg', 'Probe Nord', 9], ['m1', 'Unbekannt', 9]] }), k = W.fuerKern(w, { person: (id) => (id === 'm1' ? 'p003' : null), ort: (b) => (b === 'Probe Nord' ? 0 : null) })
    expect(k).toMatchObject({ km: [['p003', 0, 40]], nacht: [[0, 55, 'gleiche Baustelle', null]], ohneOrt: 2, geldSicht: true }); expect(k.vertrag).toBe(w.vertrag)
  })
})
