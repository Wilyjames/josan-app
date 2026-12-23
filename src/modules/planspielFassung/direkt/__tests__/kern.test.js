import { describe, it, expect } from 'vitest'
import { kernWelt, kennungen, scheinZeiten, entfernungen, vertraege, median } from '../kern/welt.js'
import { kernFaelle, faelleKurz } from '../kern/faelle.js'
import { teil } from '../bauer/kern.js'
import { teil as vorab } from '../bauer/vorab.js'
import { teilFehler } from '../lauf.js'
import { berlinMinuten, tagVon } from '../../../v2/kern/zeit.js'

const A = '11111111-1111-4111-8111-111111111111', B = '00000000-0000-4000-8000-000000000001', FZ = '22222222-2222-4222-8222-222222222222', ART = '33333333-3333-4333-8333-333333333333', ZU = '44444444-4444-4444-8444-444444444444'
const HEUTE = '2026-03-04', SO = '2026-03-08', m = (tag, uhr) => berlinMinuten(tag, uhr), JETZT = m(HEUTE, '12:00')
const schicht = (bi, ti, tag, von, bis, ort = 'Nord') => ({ engagementId: `W|${bi}|${ti}`, baustelle: ort, segment: { von: m(tag, von), bis: m(tag, bis) } })
const welt = () => ({
  engagements: [schicht(0, 2, HEUTE, '06:00', '14:00'), schicht(0, 3, '2026-03-05', '06:00', '14:00'), schicht(0, 4, '2026-03-06', '06:00', '14:00'), schicht(1, 4, '2026-03-06', '20:00', '23:00', 'Süd'), { engagementId: 'andere|0|0', baustelle: 'Nord', segment: { von: m('2026-03-09', '06:00'), bis: m('2026-03-09', '14:00') } }],
  personal: { ressourcen: [{ id: A }, { id: B }], zuteilungen: [{ ressourceId: A, engagementId: 'W|0|2' }, { ressourceId: A, engagementId: 'W|0|3' }, { ressourceId: A, engagementId: 'W|1|4' }, { ressourceId: 'name:Ohne Akte', engagementId: 'W|0|3' }] },
  fahrzeug: { fahrzeuge: [{ id: FZ }], belegt: [{ ressourceId: FZ, personId: A, quelle: 'fuhrpark-zuordnung:' + ZU }] }, material: { artikel: [{ id: ART, name: 'Funkgerät' }] },
})
const roh = () => ({ welt: welt(), namen: { [A]: 'Person A', [B]: 'Person B', 'name:Ohne Akte': 'Ohne Akte' }, fremd: ['name:Ohne Akte'], schein: { [A]: 'gueltig' }, mehrdeutig: [], nichtGelesen: [] })
const EIN = { heute: HEUTE, jetzt: JETZT, wk: 'W', haeuser: { ma: [{ n: 'Person A' }, { n: 'Person B' }, { n: 'Ohne Akte' }], bs: [{ n: 'Nord' }, { n: 'Süd' }] }, kennung: { 'schicht:0-3': [['baustelle', 0, 7], ['einsatzleitung', 1, 42]], ['fahrzeug:' + FZ]: [['fuhrpark', 0, 9]] }, stamm: [{ id: A }, { id: B }], tarif: { verbrauch: 8, preis: null, toleranz: 5 } }
const faelle = (l) => kernFaelle({ faelle: l, welt: welt(), wk: 'W', heute: HEUTE, sonntag: SO, jetzt: JETZT, tagVon })

describe('planspielFassung · direkt · Bauer kern', () => {
  it('hat die Form des Vertrags; der Ausgangsstand bleibt leer, ihn rechnet der Worker der Seite', async () => { expect(teilFehler(teil)).toEqual([]); expect(teilFehler(vorab)).toEqual([]); expect(await vorab.rechne({})).toEqual({ Z_vorab: {} }) })
  it('ersetzt jede Kennung der App, in derselben Reihenfolge, und findet Person, Fahrzeug und Schicht in den Häusern wieder', () => {
    const z = kernWelt(roh(), EIN), t = JSON.stringify(z); expect(t).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}/); expect(t).not.toMatch(/name:/)
    expect(z.p).toEqual([1, 0, 2]); expect(z.f).toEqual([9]); expect(z.eo).toEqual({ 'W|0|3': 42 }); expect(z.welt.fahrzeug.belegt[0]).toEqual({ ressourceId: 'f00', personId: 'p001', quelle: 'fuhrpark-zuordnung:z00' }); expect(z.welt.material.artikel[0].id).toBe('a00'); expect(z.schein).toEqual({ p001: 'gueltig' }); expect(z.fremd).toEqual(['p002'])
  })
  it('sagt −1 für wen es kein Haus gibt, statt jemand anderen zu nehmen', () => { const z = kernWelt(roh(), { ...EIN, stamm: [], haeuser: { ma: [], bs: [] }, kennung: {} }); expect(z.p).toEqual([-1, -1, -1]); expect(z.f).toEqual([-1]); expect(z.eo).toEqual({}); expect(z.tarif.preis).toBe(null) })
  it('Führerschein: wechselt er in der Woche, steht der Wechsel darin; nie bekannt = nicht genannt', () => {
    expect(scheinZeiten(['a', 'b', 'c'], (id, t) => (id === 'a' ? 'gueltig' : id === 'b' ? (t < 20 ? 'gueltig' : 'abgelaufen') : 'unbekannt'), [30, 10, 20])).toEqual({ a: 'gueltig', b: [[0, 'gueltig'], [20, 'abgelaufen']] })
  })
  it('Entfernung: die mittlere je Person und Baustelle; ohne Kilometer keine Angabe', () => {
    const k = kennungen(roh()), bs = new Map([['nord', 0]]), q = (km, b = 'Nord') => ({ maId: A, kmEinfach: km, baustellen: [{ baustelle: b }] })
    expect(entfernungen([q(10), q(40), q(12), q(null), q(0), q(9, 'Unbekannt'), { kmEinfach: 3, baustellen: [] }], k, bs)).toEqual([['p001', 0, 12]]); expect(median([1, 2])).toBe(1.5); expect(entfernungen(null, k, bs)).toEqual([])
  })
  it('Vertrag: ohne gelesene Kosten bleibt alles leer (kein 0), mit ihnen steht die Resthülle', () => {
    const p = [{ titel: 'V', baustellen: ['Nord'], preise: { a: '3.5', b: '' }, lose: [] }], ohne = vertraege(p, null); expect(ohne.huellen).toEqual({}); expect(ohne.vertrag[0]).toMatchObject({ kosten: null, ist: null, summe: null, preis: { a: 3.5 } })
    expect(vertraege(p, [{ titel: 'V', vertrag: { stundenSoll: 10, stundenIst: 4.5 } }]).huellen).toEqual({ Nord: { restMinuten: 330, quelle: 'Vertrag V' } }); expect(vertraege(null, null)).toEqual({ vertrag: [], huellen: {} })
  })
})
describe('planspielFassung · direkt · die Kosten im Kern', () => {
  const kosten = (mehr) => ({ sicht: true, km: [[A, 'Nord', 12], ['fremd', 'Nord', 9]], kmMatrix: [[B, 'SÜD ', 33]], tarif: { regel: 'km_satz', kmSatz: 0.3 }, vertrag: [{ t: 'V' }], huellen: { Nord: { restMinuten: 60, quelle: 'Vertrag V' } }, nacht: [['Nord', 55, 'gleiche Baustelle', null]], vergleich: { fahrt: null, nacht: null }, fehlt: ['Wochenplan: nicht gelesen'], ...mehr })
  it('ist der Teil „kosten“ da, gelten seine Werte, mit den Kennungen der Seite', () => {
    const z = kernWelt(roh(), { ...EIN, kosten: kosten() })
    expect(z).toMatchObject({ km: [['p001', 0, 12]], kmMatrix: [['p000', 1, 33]], tarif: { kmSatz: 0.3 }, vertrag: [{ t: 'V' }], huellen: { Nord: { restMinuten: 60 } }, nacht: [[0, 55, 'gleiche Baustelle', null]], geldSicht: true, geldFehlt: ['Wochenplan: nicht gelesen'], ohneOrt: 1 })
    expect(z.p).toEqual([1, 0, 2]); expect(JSON.stringify(z)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}/)
  })
  it('ohne ihn bleibt alles wie bisher', () => { const z = kernWelt(roh(), EIN); expect(z.tarif).toEqual(EIN.tarif); expect(z).not.toHaveProperty('geldSicht') })
})
describe('planspielFassung · direkt · was der Kern je Fall rechnet', () => {
  it('ein leerer Platz: genau diese Schichten; geprüft wird die nächste, die noch nicht läuft', () => { expect(faelle([{ id: 'x', sorte: 'Niemand eingeteilt', objekt: 'schicht:0-2', objekte: ['schicht:0-4', 'schicht:0-3', 'schicht:9-9'] }]).x).toEqual({ ids: ['W|0|2', 'W|0|3', 'W|0|4'], kand: 'W|0|3' }) })
  it('jemand kann nicht: ab der ersten Schicht, die noch nicht begonnen hat, bis Sonntag; eine Absage nur für ihre Schichten', () => {
    expect(faelle([{ id: 'x', sorte: 'Nachweis abgelaufen', zustand: 'blockiert', personId: A }]).x).toMatchObject({ ev: [{ art: 'ausfall', personId: A, von: '2026-03-05', bis: SO }] }); expect(faelle([{ id: 'x', sorte: 'Nachweis abgelaufen', zustand: 'blockiert', personId: A }]).x.wenn).toMatch(/^Gerechnet für den Fall/)
    expect(faelle([{ id: 'x', sorte: 'Nachweis abgelaufen', zustand: 'offen', personId: A }]).x).toBeUndefined()   // sans Sperre activée la personne travaille : rien à calculer
    expect(faelle([{ id: 'x', sorte: 'Zusage abgelehnt', personId: A, objekt: 'schicht:0-3' }]).x).toEqual({ ev: [{ art: 'ausfall', personId: A, von: '2026-03-05', bis: '2026-03-05' }], kand: 'W|0|3' })
  })
  it('Fahrzeug, Material und Leistungsnachweis werden zu ihrem Ereignis', () => {
    const r = faelle([{ id: 't', sorte: 'TÜV abgelaufen', objekt: 'fahrzeug:' + FZ }, { id: 'm', sorte: 'Material nicht bereit', objekt: 'schicht:0-3', objekte: ['bedarf:x|Funkgerät'] }, { id: 'l', sorte: 'Leistungsnachweis fehlt', objekte: ['ln:2026-03-04:0-2'] }])
    expect(r.t.ev).toEqual([{ art: 'tuev_ab', fahrzeugId: FZ, ab: HEUTE }]); expect(r.m.ev[0]).toMatchObject({ art: 'material_fehlt', baustelle: 'Nord', artikelId: ART, von: '2026-03-05', bis: '2026-03-05' }); expect(r.l.ev).toEqual([{ art: 'stunden_offen', glied: 5, schichtIds: ['W|0|2'] }])
    const k = kennungen(roh()); expect(faelleKurz(r, k).t.ev[0].fahrzeugId).toBe('f00'); expect(faelleKurz(r, k).m.ev[0].artikelId).toBe('a00')
  })
  it('gibt der Fall seine Rechnung selbst an, gilt sie; was der Kern nicht rechnet, fehlt', () => { const rechnung = { ids: ['W|1|4'], kand: 'W|1|4', wenn: 'So.' }; expect(kernFaelle({ faelle: { faelle: [{ id: 'x', sorte: 'Zusage fehlt', personId: A, rechnung }, { id: 'y', sorte: 'Etwas anderes' }] }, welt: welt(), wk: 'W', heute: HEUTE, sonntag: SO, jetzt: JETZT, tagVon })).toEqual({ x: rechnung }); expect(faelle(null)).toEqual({}); expect(faelle([{ id: 'x', rechnung: { ids: ['W|1|4'], wenn: true } }])).toEqual({ x: { ids: ['W|1|4'] } }) })
})
