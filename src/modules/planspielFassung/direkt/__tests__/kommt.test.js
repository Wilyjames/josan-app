// K1 · Teile `kommt` et `szenarien`, et leurs morceaux de D2, sur la petite semaine inventée du moteur (Nord lundi et mardi, Süd mercredi, West jeudi).
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import { kontextNeu } from '../kontext.js'
import { laufen } from '../lauf.js'
import { teil as eingang } from '../teile/eingang.js'
import { teil as szenen } from '../teile/szenen.js'
import { teil as kommt } from '../teile/kommt.js'
import { teil as szenarien } from '../teile/szenarien.js'
import { teil as kommtBau } from '../bauer/kommt.js'
import { teil as szenBau } from '../bauer/szenarien.js'
import { s, wann, szenenPacken, kommtPacken, platzVon } from '../kommt/rechnen.js'
import { titelVon, szeneVon } from '../kommt/szene.js'
import { szeneRoh } from '../kommt/szenen.js'
import { _readFromFuerBank } from '../../../../data/backendFlag.js'
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from '../../../v2/anschluss/werkzeugTor.js'
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from '../../../fuhrpark/logic.js'
import { sitzplaetze } from '../../../fahrgemeinschaft/logic.js'
import { berlinMinuten, tagVon } from '../../../v2/kern/zeit.js'
import { rechnen } from '../../../planspiel1215/host/plan1222/simkern/index.js'
import { eingangAusApp } from '../../../planspiel1215/host/plan1222/simkern/eingang.js'
import { SZENARIEN, szenarioRechnen } from '../../../planspiel1215/host/plan1222/simkern/szenarien.js'
import { voll, kasten, bloecke, KARTE, MO, DI, MI, DO, SO, materialWerkzeuge } from '../../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js'

beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }) })
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren() })
beforeEach(() => { M.stand = voll() })
const M = { stand: null }, ein = () => eingangAusApp({ stand: M.stand, jetzt: berlinMinuten(MO, '05:40') * 60000 })
const gib = (name, w) => ({ name: 'gib_' + name, braucht: [], liefert: [name], tabellen: [], rechne: async () => ({ [name]: w }) })
const lauf = async (tag, uhr, KENN = {}) => { const K = kontextNeu({ jetzt: berlinMinuten(tag, uhr) * 60000 }), r = await laufen(K, [gib('AS', { appStand: () => M.stand }), gib('KENN', KENN), eingang, szenen, kommt, szenarien, kommtBau, szenBau]); return { K, w: (n) => K.werte.get(n), z: Object.fromEntries(r.bericht.map((e) => [e.name, e])) } }

describe('planspielFassung · direkt · die nächste Stunde', () => {
  it('zählt die Schichten der Stunde, des Tages und der 7 Tage nach der Uhr der Lesung', async () => {
    const { w } = await lauf(MO, '21:30'); expect([w('KOMMT').sch1, w('KOMMT').schHeute, w('KOMMT').sch7]).toEqual([[1, 2], [1, 2], [4, 8]])
    expect(w('KOMMTBAU').h1.be).toEqual(['Nord, Mo 21.12.2026, 22:00–06:00 Uhr']); expect(w('KOMMTBAU').hUhr).toBe(berlinMinuten(MO, '21:30'))
    const m = (await lauf(MI, '09:00')).w('KOMMT'); expect([m.sch1, m.schHeute, m.sch7, m.endet]).toEqual([[1, 2], [1, 2], [2, 4], 0])
  })
  it('der Tag endet um Mitternacht in Berlin, nicht in UTC', async () => {
    M.stand = voll({ blocks: [...bloecke(), kasten('Spät', [[1, '00:15-06:00']], [['SIPO', 'p5']], [{ funktion: 'SIPO', anzahl: 1 }])] })
    const { w } = await lauf(MO, '23:30'); expect(w('KOMMT').schHeute[0]).toBe(1); expect(w('KOMMT').sch1[0]).toBe(2)
  })
  it('7 Tage reichen in die nächste Woche hinein', async () => {
    const st = voll(); M.stand = { ...st, weeks: [...st.weeks, { tag: 'KW53-2026', monday: '2026-12-28T11:00:00.000Z', blocks: [kasten('Nord', [[0, '22:00-06:00'], [2, '22:00-06:00'], [6, '23:55-06:00']], [['SIPO', 'p1'], ['SAKRA', 'p2']])] }] }
    expect((await lauf(SO, '23:50')).w('KOMMT').sch7).toEqual([2, 4]); expect((await lauf(DO, '05:00')).w('KOMMT').sch7).toEqual([3, 6])
  })
  it('eine Lücke ist rot und führt zu IHRER Schicht in der Stadt ; eine fremde Woche führt nirgends hin', async () => {
    M.stand = voll({ blocks: [kasten('Nord', [[0, '22:00-06:00']], [['SIPO', null], ['SAKRA', 'p2']])] })
    const { w } = await lauf(MO, '21:30', { 'schicht:0-0': [['einsatzleitung', 4, 77]] }); expect(w('KOMMT').rot).toHaveLength(1); expect(w('KOMMT').rot[0].objekt).toMatchObject({ bd: '0-0', montag: MO, tag: MO, baustelle: 'Nord', dieseWoche: true })
    expect(w('KOMMTBAU').h1).toMatchObject({ n: 1, sch: [1, 2] }); expect(w('KOMMTBAU').h1.rot[0][5]).toEqual(['einsatzleitung', 4, 77]); const leer = (await lauf(MO, '21:30')).w('KOMMTBAU').h1.rot[0]; expect(leer.slice(5)).toEqual([null, null, 'Diese Schicht steht nicht in der Stadt.'])
  })
  it('kein Plan: nicht gelesen, mit Grund, und nie eine Null', async () => {
    for (const st of [null, { weeks: [] }]) { M.stand = st; const { K, z } = await lauf(MO, '05:40'); expect([z.kommt.zustand, z.szenarien.zustand, z.kommt_bau.zustand, z.szenarien_bau.zustand]).toEqual([st ? 'fehler' : 'ausgelassen', st ? 'fehler' : 'ausgelassen', 'ausgelassen', 'ausgelassen']); expect((st ? z.kommt : z.eingang).grund).toMatch(/nicht gelesen/); expect(K.werte.has('KOMMT')).toBe(false) }
  })
})

describe('planspielFassung · direkt · ganze Ereignisse', () => {
  it('in Tranchen gerechnet: dasselbe wie an einem Stück, für alle 16', async () => {
    const { w } = await lauf(MO, '05:40'), EIN = ein(), S = w('SZENARIEN'); expect(S.szenarien.map((x) => x.id)).toEqual(Object.keys(SZENARIEN)); expect(S.jetzt).toBe(EIN.jetzt)
    for (const x of S.szenarien) expect({ ...x, schritte: x.schritte.map(({ objekt, ...y }) => ({ ...y, tag: objekt && objekt.tag })) }).toEqual(((y) => ({ ...y, schritte: y.schritte.map(({ schicht, ...q }) => ({ ...q, tag: schicht && tagVon(schicht.von) })) }))(szeneVon(szenarioRechnen(x.id, EIN)))); expect(S.szenarien[0].schritte).toHaveLength(6); expect(S.szenarien[0].schritte[0].satz).toMatch(/^Eine Person fällt aus für/)
  })
  it('zwischen zwei Rechnungen kommt der Bildschirm dran, und ein Abbruch hält an', async () => {
    const EIN = ein(); let n = 0, frei = 0, da = true; const tick = () => { frei++; if (da) setTimeout(tick, 0) }; setTimeout(tick, 0)
    const zaehl = (...a) => { n++; return rechnen(...a) }; await szeneRoh('netz.ereignisse', '', EIN, { spielen: szenarioRechnen, rechnen: zaehl }); da = false; expect(n).toBe(8); expect(frei).toBeGreaterThanOrEqual(7)
    const st = new AbortController(); st.abort(new Error('halt')); await expect(szeneRoh('montag', '', EIN, { spielen: szenarioRechnen, rechnen, signal: st.signal })).rejects.toThrow('halt')
  })
  it('ein Ereignis, das scheitert, sagt es', async () => {
    const r = await szeneRoh('montag', 'Montag', ein(), { spielen: szenarioRechnen, rechnen: () => { throw new Error('x') } }); expect(r).toMatchObject({ id: 'montag', titel: 'Montag', gelesen: false, schritte: [] }); expect(r.grund).toMatch(/^Nicht gerechnet: x/)
  })
  it('gleicher Plan, eine Viertelstunde lang: nicht neu gerechnet ; neuer Plan: neu', async () => {
    const a = (await lauf(DI, '10:00')).w('SZERG'), b = (await lauf(DI, '10:14')).w('SZERG'), c = (await lauf(DI, '10:15')).w('SZERG'); expect(b).toBe(a); expect(c).not.toBe(a); M.stand = voll(); expect((await lauf(DI, '10:16')).w('SZERG')).not.toBe(c)
  })
  it('keine Schicht mehr in der Woche: jedes Ereignis behält eine Zeile mit seinem Grund', async () => {
    const { w } = await lauf(SO, '23:50'), S = w('SZENBAU').s; expect(S).toHaveLength(16); for (const q of S) expect(q[1].length).toBeGreaterThan(0); expect(S[0]).toEqual(['Montag 05:40 → 05:52', [['jetzt', 'In dieser Woche gibt es dafür keinen Fall.', null, null, [], '', '', null, 'In dieser Woche gibt es dafür keinen Fall.']]])
  })
})

describe('planspielFassung · direkt · der Weg zum Ding', () => {
  const o = { bd: '0-0', montag: MO, tag: MO, baustelle: 'Nord', dieseWoche: true }
  const KENN = { 'schicht:0-0': [['wochenplan', 1, 9], ['einsatzleitung', 4, 1]], [`ln:${MO}:0-0`]: [['sakra', 3, 2], ['berichte', 3, 2]], [`ohnefahrt:${MO}:Nord`]: [['fahrgemeinschaft', 0, 3]], 'bedarf:p1:Nord': [['unterkunft', 0, 4]], 'mitarbeiter:p1': [['mitarbeiter', 2, 5]] }
  it('jedes Haus zeigt sein eigenes Ding zu derselben Schicht ; ohne Wunsch die Einsatzleitung', () => {
    expect(platzVon(KENN, o)).toEqual(['einsatzleitung', 4, 1]); expect(platzVon(KENN, o, ['lohn', 'berichte'])).toEqual(['berichte', 3, 2]); expect(platzVon(KENN, o, ['fahrgemeinschaft'])).toEqual(['fahrgemeinschaft', 0, 3])
    expect(platzVon(KENN, { ...o, dieseWoche: false, montag: '2026-12-28', tag: '2026-12-28' })).toBe(null); expect(platzVon(KENN, null)).toBe(null)   // dieselbe Stelle im Raster einer anderen Woche ist NICHT dieselbe Schicht
  })
  it('ein fehlendes Bett führt in die Unterkunft, ein Nachweis zur Person ; sonst steht da, warum nicht', () => {
    const rot = (art, objekt = o) => kommtPacken({ rot: [{ titel: 'T', text: '', objekt, art, personen: ['p1'] }], beginnt: [], sch1: [0, 0], schHeute: [0, 0], sch7: [0, 0], jetzt: 1 }, KENN).h1.rot[0].slice(5)
    expect(rot('BETT')).toEqual([['einsatzleitung', 4, 1], ['unterkunft', 0, 4], '']); expect(rot('NACHWEIS')[1]).toEqual(['mitarbeiter', 2, 5]); expect(rot('SCHICHT')[1]).toEqual(['einsatzleitung', 4, 1])
    expect(rot('SCHICHT', { ...o, dieseWoche: false, montag: '2026-12-28', tag: '2026-12-28' })).toEqual([null, null, 'Diese Schicht liegt in einer anderen Woche. Die Stadt zeigt nur die laufende.'])
  })
  it('ein Ereignis führt zum Ding seiner Schicht ; ein erfundener Auftrag hat keins', async () => {
    const { w } = await lauf(MO, '05:40', KENN), S = w('SZENBAU').s; expect(S[0][1][0].slice(7)).toEqual([['einsatzleitung', 4, 1], '']); expect(S[0][1][1].slice(7)).toEqual([['einsatzleitung', 4, 1], ''])
    for (const q of S) for (const y of q[1]) expect([y.length, !!y[7] !== !!y[8]]).toEqual([9, true])
    expect(S[Object.keys(SZENARIEN).indexOf('netz.ereignisse')][1][2][8]).toBe('Diese Schicht gibt es nur in der Probe.')
  })
})

describe('planspielFassung · direkt · Worte für die Seite', () => {
  it('Fahrzeuge werden gezählt, nicht Schichten', () => {
    const o = (l) => ({ titel: `${l.length} Fahrzeuge wechseln, 1 Person springt ein`, schritte: l.map((fahrzeugId) => ({ fahrzeugId })) })
    expect(titelVon(o(['a', 'b', 'a']))).toBe('2 Fahrzeuge würden wechseln (in 3 Schichten), 1 Person springt ein'); expect(titelVon(o(['a', 'a']))).toBe('1 Fahrzeug würde wechseln (in 2 Schichten), 1 Person springt ein'); expect(titelVon({ titel: '1 Fahrzeug wechselt (in 2 Schichten)', schritte: [{ fahrzeugId: 'a' }, { fahrzeugId: 'a' }] })).toBe('1 Fahrzeug wechselt (in 2 Schichten)'); expect(titelVon({ titel: 'Neu ordnen' })).toBe('Neu ordnen')
  })
  it('Text der Seite: kein fremdes HTML, Datum und Zahl wie im Büro ; die Nacht nach der Zeitumstellung stimmt', () => {
    expect(s('<b>"A|B"</b>  am 2026-03-05')).toBe('&lt;b&gt;&quot;A/B&quot;&lt;/b&gt; am 05.03.2026'); expect(s('12345,5 Std')).toBe('12.345,5 Std'); expect(s(null)).toBe('')
    expect(wann(berlinMinuten('2026-03-28', '22:00'), berlinMinuten('2026-03-29', '06:00'))).toBe('Sa 28.03.2026, 22:00–06:00 Uhr')
    expect(szenenPacken({ jetzt: 1, szenarien: [{ titel: 'T', schritte: [{ t: 'a', satz: 'b', verloren: 1, offen: 2, orte: ['einsatzleitung', 'unbekannt'], bester: { titel: 'X', satz: 'Y' }, ohne: null }] }] }, {}).s).toEqual([['T', [['a', 'b', 1, 2, ['el', 'zw'], 'X: Y', '', null, 'Dieser Schritt trifft keine Schicht.']]]])
  })
})
