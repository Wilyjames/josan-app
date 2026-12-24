import { describe, it, expect } from 'vitest'
import { restForm, fristen, MOTOREN_NAMEN } from '../form/rest.js'
import { teil } from '../bauer/rest.js'
import { d2Fuer, gedFuer } from '../form/ohneRecht.js'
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
  it('ein Fall trägt die ganze Liste hinter seiner Zahl, auch über 40 hinaus; ein Ding, das es nicht gibt, hat keinen Platz', () => {
    const eintraege = [{ name: 'Rolle <A>', neben: 'fehlt „Menü“', zustand: 'blockiert', objekt: 'schicht:0-1' }, ...Array.from({ length: 59 }, (_, i) => ({ name: `N${i}`, neben: null, zustand: 'offen', objekt: i ? null : 'schicht:9-9' }))]
    const f = restForm({ ...basis, FAELLE: [{ id: 'x', titel: 'X', ort: 'qm', zustaendig: 'qm', eintraege }, { id: 'y', titel: 'Y', ort: 'qm', zustaendig: 'qm' }] }).f; expect(f[0].li).toHaveLength(60); expect(f[0].li.slice(0, 2)).toEqual([['Rolle &lt;A&gt;', 'fehlt „Menü“', 'x', 0], ['N0', '', 'w', -1]]); expect(f[1].li).toEqual([])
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
  it('die ganzen Ereignisse sind noch unterwegs: eine Zeile sagt es, die Öffnung gilt als nicht zu Ende ; danach ist beides weg', async () => {
    const halt = { satz: '', geprueft: 1, punkte: [], baustellen: [], szenarien: [], nichtGelesen: [] }, W = { D1, KENN, IQ: { mitarbeiter }, MOTOREN: { quelle: 'q', motoren: [{ id: 'halt', name: 'Hält', macht: 'x', wort: 'w', satz: 's', um: '9', ergebnis: halt }] } }
    const K = kontextNeu({ jetzt: basis.jetzt }); for (const [n, w] of Object.entries(W)) { K.werte.set(n, w); K.zeiten.set(n, K.jetzt) } K.spaet.add('SZERG')
    const a = (await teil.rechne(K)).D2; expect(a.wird).toBe(1); expect(a.m.halt.h.s).toHaveLength(1); expect(a.m.halt.h.s[0][1][0][1]).toContain('gerade durchgespielt'); expect(a.ng).toContainEqual(['motor halt', 'wird gerade gerechnet'])
    K.spaet.clear(); K.werte.set('SZENBAU', { sUhr: 540, s: [['S', []]] }); const b = (await teil.rechne(K)).D2; expect(b.wird).toBe(undefined); expect(b.m.halt.h.s).toEqual([['S', []]]); expect(b.ng.some(([n]) => n === 'motor halt')).toBe(false)
  })
  it('wer ist dran: die Hand des laufenden Vorgangs, sonst die Vertretung, ohne DRAN das zuständige Profil', () => {
    const FAELLE = [{ id: 'a', titel: 'A', ort: 'fuhrpark', zustaendig: 'fuhrpark', ablauf: { vorgang: 'k1' } }, { id: 'b', titel: 'B', ort: 'qm', zustaendig: 'qm' }], DRAN = { vorgaenge: [{ id: 'k1', dran: 'material' }], vertretung: null, verdeckt: [] }
    expect(restForm({ ...basis, FAELLE }).f.map((q) => q.wer)).toEqual(['fp', 'qm']); const f = restForm({ ...basis, FAELLE, DRAN }).f; expect(f.map((q) => q.wer)).toEqual(['ma', 'qm']); expect(f[0].p).toEqual(expect.arrayContaining(['gf', 'ma', 'fp']))
  })
  it('springt die Vertretung ein, steht das zuständige Profil dabei; wer die Abwesenheit nicht sieht, liest dasselbe Profil', () => {
    const FAELLE = [{ id: 'a', titel: 'A', ort: 'fuhrpark', zustaendig: 'fuhrpark' }], f = (DRAN) => { const { wer, fuer } = restForm({ ...basis, FAELLE, DRAN }).f[0]; return [wer, fuer] }
    expect(f({ vorgaenge: [], vertretung: { fuhrpark: 'material' }, verdeckt: [] })).toEqual(['ma', 'fp']); expect(f({ vorgaenge: [], vertretung: {}, verdeckt: ['fuhrpark'] })).toEqual(['fp', undefined])
  })
  it('eine Korrektur bringt beide Werte mit; ohne gelesenen Verlauf fehlt das Zeichen dafür', () => {
    const d = restForm({ ...basis, VERLAUF: { ereignisse: [V.ereignisse[0], { ...V.ereignisse[1], korrektur: { was: 'Uhrzeit', alt: '06:00–14:30', neu: '07:00–15:30', spaet: 2 } }] } })
    expect(d.kor).toBe(1); expect(d.e[0]).toHaveLength(9); expect(d.e[1][9]).toEqual(['Uhrzeit', '06:00–14:30', '07:00–15:30', 2]); expect(restForm({ ...basis, VERLAUF: null })).not.toHaveProperty('kor')
  })
  it('kein Betrag in D2 und Z_ged außer mit dem Recht der App auf Beträge ; ein unbekanntes Profil hat kein Recht', () => {
    const z = (einheit, wert, text) => ['Wert', 'Satz', 'Regeln', 'zahl', wert, text, einheit, 777, 7770, 77, [[777, '777 €', 0]], 'Standard', '', 777, 1, '', [[777, 'x', '', [], 777]], '']
    const D2 = { f: [{ x: 'Rechnung 1.777,50 € offen, 12,5 Std.' }], m: { kosten: { c: { g: { erloes: 777 }, p: [[3, 'Projekt', 777, 0, null, '', 25, 'A: 777,20 € sind pauschal umgelegt', [777, 9000, 120.5, 8], [['Umlage', 777]]]], b: [] } } }, ei: { g: { h: { l: [z('€', 777, '777,00 €'), z('Tage', 5, '5 Tage')] } } } }
    for (const p of ['einsatzleiter', 'lohn', 'mitarbeiter', '', undefined]) { const d = d2Fuer(D2, p), t = JSON.stringify([{ ...d, ei: d.ei.g.h.l[0] }, gedFuer({ a: ['kostet 777 €'] }, p)]); expect(t, String(p)).not.toMatch(/77/); expect(t).toContain('12,5 Std.'); expect(d.ei.g.h.l[1].slice(0, 10)).toEqual(D2.ei.g.h.l[1].slice(0, 10)); expect(d2Fuer(d, p)).toEqual(d) }
    for (const p of ['chefin', 'master']) expect(d2Fuer(D2, p), p).toBe(D2)   // das Recht der App (sonder.gewinn_sehen, ich.js), nicht eine eigene Liste
  })
})
