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
import { s, wann, szenenPacken } from '../kommt/rechnen.js'
import { titelVon, szeneVon } from '../kommt/szene.js'
import { szeneRoh } from '../kommt/szenen.js'
import { _readFromFuerBank } from '../../../../data/backendFlag.js'
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from '../../../v2/anschluss/werkzeugTor.js'
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from '../../../fuhrpark/logic.js'
import { sitzplaetze } from '../../../fahrgemeinschaft/logic.js'
import { berlinMinuten } from '../../../v2/kern/zeit.js'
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
    expect(w('D2_KOMMT_H')['1h'].be).toEqual(['Nord, Mo 21.12.2026, 22:00–06:00 Uhr']); expect(w('D2_KOMMT_H').uhr).toBe(berlinMinuten(MO, '21:30'))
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
    const { w } = await lauf(MO, '21:30', { 'schicht:0-0': [['einsatzleitung', 4, 77]] }); expect(w('KOMMT').rot).toHaveLength(1); expect(w('KOMMT').rot[0].objekt).toBe('schicht:0-0')
    expect(w('D2_KOMMT_H')['1h']).toMatchObject({ n: 1, sch: [1, 2] }); expect(w('D2_KOMMT_H')['1h'].rot[0][5]).toEqual(['einsatzleitung', 4, 77]); expect((await lauf(MO, '21:30')).w('D2_KOMMT_H')['1h'].rot[0][5]).toBe(null)
  })
  it('kein Plan: nicht gelesen, mit Grund, und nie eine Null', async () => {
    for (const st of [null, { weeks: [] }]) { M.stand = st; const { K, z } = await lauf(MO, '05:40'); expect([z.kommt.zustand, z.szenarien.zustand, z.kommt_bau.zustand, z.szenarien_bau.zustand]).toEqual([st ? 'fehler' : 'ausgelassen', st ? 'fehler' : 'ausgelassen', 'ausgelassen', 'ausgelassen']); expect((st ? z.kommt : z.eingang).grund).toMatch(/nicht gelesen/); expect(K.werte.has('KOMMT')).toBe(false) }
  })
})

describe('planspielFassung · direkt · ganze Ereignisse', () => {
  it('in Tranchen gerechnet: dasselbe wie an einem Stück, für alle 16', async () => {
    const { w } = await lauf(MO, '05:40'), EIN = ein(), S = w('SZENARIEN'); expect(S.szenarien.map((x) => x.id)).toEqual(Object.keys(SZENARIEN)); expect(S.jetzt).toBe(EIN.jetzt)
    for (const x of S.szenarien) expect(x).toEqual(szeneVon(szenarioRechnen(x.id, EIN))); expect(S.szenarien[0].schritte).toHaveLength(6); expect(S.szenarien[0].schritte[0].satz).toMatch(/^Eine Person fällt aus für/)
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
    const { w } = await lauf(SO, '23:50'), S = w('D2_HALT_S'); expect(S).toHaveLength(16); for (const q of S) expect(q[1].length).toBeGreaterThan(0); expect(S[0]).toEqual(['Montag 05:40 → 05:52', [['jetzt', 'In dieser Woche gibt es dafür keinen Fall.', null, null, [], '', '']]])
  })
})

describe('planspielFassung · direkt · Worte für die Seite', () => {
  it('Fahrzeuge werden gezählt, nicht Schichten', () => {
    const o = (l) => ({ titel: `${l.length} Fahrzeuge wechseln, 1 Person springt ein`, schritte: l.map((fahrzeugId) => ({ fahrzeugId })) })
    expect(titelVon(o(['a', 'b', 'a']))).toBe('2 Fahrzeuge wechseln (in 3 Schichten), 1 Person springt ein'); expect(titelVon(o(['a', 'a']))).toBe('1 Fahrzeug wechselt (in 2 Schichten), 1 Person springt ein'); expect(titelVon({ titel: 'Neu ordnen' })).toBe('Neu ordnen')
  })
  it('Text der Seite: kein fremdes HTML, Datum und Zahl wie im Büro ; die Nacht nach der Zeitumstellung stimmt', () => {
    expect(s('<b>"A|B"</b>  am 2026-03-05')).toBe('&lt;b&gt;&quot;A/B&quot;&lt;/b&gt; am 05.03.2026'); expect(s('12345,5 Std')).toBe('12.345,5 Std'); expect(s(null)).toBe('')
    expect(wann(berlinMinuten('2026-03-28', '22:00'), berlinMinuten('2026-03-29', '06:00'))).toBe('Sa 28.03.2026, 22:00–06:00 Uhr')
    expect(szenenPacken({ jetzt: 1, szenarien: [{ titel: 'T', schritte: [{ t: 'a', satz: 'b', verloren: 1, offen: 2, orte: ['einsatzleitung', 'unbekannt'], bester: { titel: 'X', satz: 'Y' }, ohne: null }] }] })).toEqual([['T', [['a', 'b', 1, 2, ['el', 'zw'], 'X: Y', '']]]])
  })
})
