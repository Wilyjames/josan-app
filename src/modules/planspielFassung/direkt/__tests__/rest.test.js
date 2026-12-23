import { describe, it, expect } from 'vitest'
import { restForm, fristen, MOTOREN_NAMEN } from '../form/rest.js'
import { teil } from '../bauer/rest.js'
import { kontextNeu } from '../kontext.js'
import { laufen } from '../lauf.js'
const D1 = { bs: [{ n: 'Testdorf' }, { n: 'Testdorf Nord' }], ma: [{ n: 'Erika Beispiel' }, { n: 'Max Muster' }], o: [{ l: ['bs.1', 'ma.1'] }, { l: ['ma.0'] }], bahn: [[], [], [[], [], [0, 1]]], h: {} }
const KENN = { 'schicht:0-1': [['einsatzleitung', 2, 0], ['wochenplan', 1, 0]], 'schicht:0-2': [['einsatzleitung', 2, 1]] }, mitarbeiter = [{ id: 'e' }, { id: 'm' }]
const basis = { D1, KENN, mitarbeiter, heute: '2026-12-22', kw: 'KW 52', jetzt: Date.UTC(2026, 11, 22, 9) }
const V = { ereignisse: [{ t: '2026-12-21T08:00:00.000Z', art: 'bestaetigung.schicht_bestaetigt', von: 'mitarbeiter', nach: 'einsatzleitung', text: 'Schicht bestätigt', wer: 'Erika Beispiel', baustelle: 'testdorf nord', objekt: 'schicht:0-1', person: 'Erika Beispiel' }, { t: '2026-12-21T08:01:00.000Z', art: 'bestaetigung.woche_bestaetigt', von: 'mitarbeiter', nach: 'einsatzleitung', text: 'Woche bestätigt', wer: null, kw: 'KW 52', personId: 'e' }, { t: '2026-12-21T08:02:00.000Z', art: 'bestaetigung.woche_bestaetigt', von: 'mitarbeiter', nach: 'einsatzleitung', text: 'Woche bestätigt', wer: null, kw: 'KW 51', personId: 'm' }] }
describe('planspielFassung · direkt · rest (D2)', () => {
  it('Verlauf: Sekunden ab dem ersten Eintrag, Indizes auf Baustelle, Ding und Person; Zusage durch die Schicht oder die ganze Woche', () => {
    const d = restForm({ ...basis, VERLAUF: V }); expect(d.e[0]).toEqual([0, 0, 1, 0, 0, 1, 0, 0, 0]); expect(d.e[1][0]).toBe(60); expect(d.e[1][4]).toBe(-1); expect(d.t).toEqual(['Schicht bestätigt', 'Woche bestätigt']); expect([d.zs, d.za]).toEqual([[0, 1], 2])
  })
  it('was fehlt, ist null und steht mit Grund in ng; ein leerer Verlauf ist gelesen und leer', () => {
    const d = restForm(basis), n = Object.fromEntries(d.ng); expect([d.e, d.f, d.za, d.sh, d.pr, d.si, d.ab, d.ei]).toEqual(Array(8).fill(null)); expect(n).toMatchObject({ verlauf: 'nicht gelesen', faelle: 'nicht gelesen', stunde: 'nicht gelesen' }); for (const m of MOTOREN_NAMEN) expect(n['motor ' + m]).toBe('nicht gelesen')
    const l = restForm({ ...basis, VERLAUF: { ereignisse: [], abgeschnitten: true } }); expect([l.e, l.zs, l.za, l.t0]).toEqual([[], [], 2, basis.jetzt]); expect(l.ng).toContainEqual(['verlauf', 'nur die letzten Einträge gelesen'])
  })
  it('ein Abschnitt mit gebrochener Form reißt die anderen nicht mit', () => {
    const d = restForm({ ...basis, SIGNALE: { signale: null }, FAELLE: [{ id: 'x', titel: 'Bus <1>', ort: 'baustelle', baustelle: 'Testdorf', zustaendig: 'fuhrpark', objekt: 'schicht:0-1', frist: '2026-12-24' }], MOTOREN: { quelle: 'q', motoren: [{ id: 'halt', name: 'Hält', wort: 'bereit', satz: 'gut', ergebnis: {} }] } })
    expect(d.si).toBe(null); expect(d.f[0]).toMatchObject({ haus: 'bs.0', ort: 'bs.0', ti: 'Bus &lt;1&gt;', bis: '24.12.2026', wer: 'fp', ob: [0], ro: { einsatzleitung: 2, wochenplan: 1 }, p: ['gf', 'fp'] }); expect(d.m.halt).toMatchObject({ n: 'Hält', wort: 'nicht gelesen' }); expect(d.ng.map((x) => x[0])).toEqual(expect.arrayContaining(['signale', 'motor halt']))
  })
  it('Fristen: nur was nicht in Ordnung ist und eine Frist hat, dazu jeder TÜV, nach Tag', () => {
    const o = (id, art, zustand, frist, x) => ({ id, art, zustand, frist, name: id, grund: 'g', ...x }); expect(fristen({ 'profil/einsatzleiter': { m: { objekte: [o('s', 'schicht', 'offen', '24.12.2026, 06:00 Uhr', { stunden: 8 }), o('p', 'person', 'offen', '23.12.2026')] } }, fuhrpark: { m: { objekte: [o('f', 'fahrzeug', 'ok', '23.12.2026', { bedingungen: [{ name: 'TÜV bis 22.12.2026' }] })] } }, qm: { fehler: 'x' } }).map((x) => [x[0], x[1], x[5]])).toEqual([['2026-12-22', 'fuhrpark', 'f'], ['2026-12-24', 'einsatzleitung', 's']])
  })
  it('die nächste Stunde und die Szenarien kommen, wenn sie da sind, von ihren eigenen Teilen', () => {
    const h = (k) => ({ key: k, titel: k, rot: [], beginnt: [] }), M = { motoren: [{ id: 'kommt', ergebnis: { horizonte: [h('1h'), h('heute')], voraus: [], letzteWoche: [] } }, { id: 'halt', ergebnis: { punkte: [], baustellen: [], szenarien: [] } }] }, x = { ...basis, BAU: {}, MOTOREN: M }
    const d = restForm({ ...x, kommtH: { h1: { n: 2, be: ['a', 'b'] }, heute: {}, h7: {}, hUhr: '09:00' }, haltS: { sUhr: '09:00', s: [['S', []]] } }); expect(d.m.kommt.k.h.map((q) => [q.k, q.n])).toEqual([['1h', 2], ['heute', 0]]); expect(d.m.kommt.k.hUhr).toBe('09:00'); expect(d.m.halt.h.s).toEqual([['S', []]]); expect(d.m.halt.h.sUhr).toBe('09:00'); expect(restForm(x).m.kommt.k.hUhr).toBeUndefined()
  })
  it('als Bauer: läuft auch ohne die anderen Teile und nimmt Tag und Woche aus dem Lauf', async () => {
    const K = kontextNeu({ jetzt: basis.jetzt }), g = { name: 'g', braucht: [], liefert: ['D1', 'KENN', 'IQ', 'VERLAUF'], tabellen: [], rechne: async () => ({ D1, KENN, IQ: { mitarbeiter }, VERLAUF: V }) }
    const { bericht, fehler } = await laufen(K, [teil, g]); expect(fehler).toEqual([]); expect(bericht.map((b) => b.zustand)).toEqual(['fertig', 'fertig']); expect(K.D2.zs).toEqual([0, 1]); expect(K.D2.ng.length).toBeGreaterThan(5)
  })
})
