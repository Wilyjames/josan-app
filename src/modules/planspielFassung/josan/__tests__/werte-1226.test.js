// Vier Instrumente, eine Zahl : Wily (werte1226.js) neben dem Code, den die Stadt ausliefert (public/planspiel-fassung/direkt-*.js : KOSTEN, ANFAHRT, VORAUSK). Monde INVENTÉ.
import { afterEach, describe, expect, it } from 'vitest'
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'
import { schalterLeserSetzen } from '../../../../lib/schalterKarte.js'
import { berlinMinuten, berlinTeile } from '../../../v2/kern/zeit.js'
import { arbzgArbeitsMinuten } from '../../../../lib/pauseRegel.js'
import { FAKTEN, fristenZahl, kostenVon, wertAntwort } from '../werte1226.js'
import { mitOffen } from '../offen1226.js'
import { frageLesen } from '../frage.js'
import { hatEineRechnung, zwillingFragt } from '../kopf.js'
import { antwortAus } from '../antwort.js'

const an = (b = true) => schalterLeserSetzen(() => ({ 'zwilling:leitstand_1226': b ? 'an' : 'aus', 'josan:zwilling_eins_1223': 'an', 'planspiel:fassung_1223': 'an', 'planung:bester_plan_vor_senden_1224': 'an' }))
afterEach(() => schalterLeserSetzen(null))
const TAG = '2026-12-23', J = berlinMinuten(TAG, '10:00'), um = (t, u) => berlinMinuten(t, u)
const D1 = { ma: ['Ada Muster', 'Bo Beispiel', 'Cy Probe', 'Di Test'].map((n) => ({ n })), bs: [{ n: 'Musterheim' }, { n: 'Probestadt' }, { n: 'Testdorf' }], o: [
  { a: 'schicht', n: 'Musterheim', f: '23.12.2026', q: ['18:00–02:00 Uhr'], k: '' }, { a: 'schicht', n: 'Musterheim', f: '24.12.2026', q: ['07:00–15:00 Uhr'], k: 'Mi · Niemand' },
  { a: 'schicht', n: 'Probestadt', f: '23.12.2026', q: ['10:30–18:00 Uhr'], k: '' }, { a: 'schicht', n: 'Testdorf', f: '23.12.2026', q: ['14:00–20:00 Uhr'], k: '' }, { a: 'wagen', n: 'XX-UE 1' }] }
const s = (id, o, b, von, bis, m = {}) => ({ id, o, b, bn: D1.bs[b].n, von, bis, beginn: Math.max(von, J), off: 300, min: 300, gr: ['1 × 150 SA nicht besetzt'], bes: [], fz: null, ...m })
const WO = [s('a', 0, 0, um(TAG, '18:00'), um('2026-12-24', '02:00')), s('b', 1, 0, um('2026-12-24', '07:00'), um('2026-12-24', '15:00'), { gr: [] }), s('c', 2, 1, um(TAG, '10:30'), um(TAG, '18:00'), { gr: ['Fahrzeug fehlt'] })]
const mit = (x, bes, fz = null) => ({ ...x, bes: bes.map((p) => ({ p, fn: '150' })), fz })
const WAHL = [mit(WO[0], [0, 1]), mit(WO[1], [0], { art: 'neu', f: 4 }), mit(WO[2], [2])]
const woche = { gelesen: true, woche: WO, opt: [{ rang: 1, wahl: WAHL, p: [0, 1, 2], f: [4] }] }
const KERN0 = { heute: TAG, jetzt: J, wk: 'w', eo: {}, p: [0, 1, 2, 3], welt: { engagements: [] }, km: [['P0', 0, 30], ['P3', 1, 700]], kmMatrix: [['P1', 0, 220]], tarif: { regel: 'verbrauch', preis: 1.8, verbrauch: 8, toleranz: 10 }, nacht: [[1, 60, '01.12.2026']], standard: { fahrzeug: 85 } }
const FR = [['fp', 'XX-UE 1', 'TÜV läuft ab', '23.12.2026', 0, [0, 0, 4]], ['vw', 'Ersthelfer – Ada Muster', 'läuft ab', '24.12.2026', 0, null], ['vw', 'Ersthelfer – Bo Beispiel', 'läuft ab', '24.12.2026', 0, null], ['kr', 'Fahrt', 'wartet', '23.12.2026', 0, null], ['kr', 'Fahrt 2', 'wartet', '23.12.2026', 0, null],
  ['el', 'Musterheim', 'Zusage fehlt', '23.12.2026', 8, [0, 0, 0]], ['pm', 'BS Musterheim', '3 Schichten: offen', '23.12.2026', 0, null], ['vw', 'Alt', 'läuft ab', '20.12.2026', 0, null], ['vw', 'Weit', 'läuft ab', '15.01.2027', 0, null]]
const D2 = { f: [{ id: 'pflicht-x', fo: [['el', 'Testdorf, Mi 23.12.2026, 14:00–20:00 Uhr: fällt aus', 5, 'x', 'einsatzleitung', 3]] }, { id: 'antrag-y', fo: [] }], m: { kommt: { um: '10:00', k: { h: [{ rot: [] }, {}, {}], fr: FR, ue: 4 } } } }
const kom = { n3: { reihen: [['2026-12-28', 53, 'abwesenheit', '', [['x', 2, 0, 0]]], ['2027-01-04', 1, 'abwesenheit', '', [['x', 1, 0, 0]]]] } }
const welt = (m = {}) => ({ D1, D2, kern: KERN0, k: 'gf', kom, fahrt: { kmh: 50, puffer: 15 }, bett: { km: 400, min: 180 }, ged: { g: {}, p: { 0: { g8: [8, 10, 3, 0, 0, 0], dw: [0, 0, 0] }, 1: { g8: [8, 10, 1, 1, 4, 2], dw: [0, 0, 0] }, 2: { g8: [8, 10, 1, 1, 4, 1], dw: [0, 0, 0] } }, auto: { auftraege: { n: 9, status: { wartet_ja: 8 } } } }, entschieden: { antworten: [{ art: 'absage', objekt: 'x', person: 'Di Test' }] }, woche, ...m })

/** KOSTEN, ANFAHRT und VORAUSK, wie die Seite sie ausliefert, auf demselben Monde. */
function seite(b) {
  const dir = path.resolve('public/planspiel-fassung'), t = fs.readdirSync(dir).filter((n) => /^direkt-.*\.js$/.test(n)).map((n) => fs.readFileSync(path.join(dir, n), 'utf8')).find((x) => x.includes('const VORAUSK = (() => {'))
  const teil = (kopf) => { const a = t.indexOf(kopf); expect(a, kopf).toBeGreaterThan(-1); return t.slice(a, t.indexOf('\n})();', a) + 6) }, ohnePause = arbzgArbeitsMinuten
  const c = { console, performance, ZUSATZ: { kern: b.kern, kom: b.kom }, OBJ: b.D1.o, MA: b.D1.ma, BS: b.D1.bs, RE: b.D2, KOM: b.kom, FALL: b.D2.f.map((f) => ({ id: f.id, st: f.st || 0, f })), S: { zd: null, profil: b.k, hor: 0 }, AN: { kmh: b.fahrt.kmh, ohnePreis: false, geld: { bett: null, wechsel: null, km: {}, min: {} }, zahl: () => 0 }, GELDSICHT: () => true, NM: (i) => b.D1.ma[i].n, FPUFFER: () => b.fahrt.puffer, TEMPO: () => b.fahrt.kmh,
    BETR: { da: true, bett: () => b.bett }, KERN: { berlinMinuten, berlinTeile, tagVon: (m) => berlinTeile(m).tag }, R: { woche: () => b.woche }, zahl: (n, x, y) => `${n} ${n === 1 ? x : y}`, std: String, komma: String, und: (l) => l.join(' und '), UNGELESEN: new Set(), kfall: () => '', FALLE: () => null, HBIS: () => '', C: {}, ico: () => '', kn: () => '', HAUS: {}, HVON: { el: 'einsatzleitung', fp: 'fuhrpark', vw: 'verwaltung', kr: 'kraftstoff', pm: 'projektmanager' },
    stdM: String, deK: (x) => x, plusT: (x, n) => new Date(Date.parse(x + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10), RECHNER: { arbeitAb: (von, bis, ab) => { const d = bis - von, rest = Math.max(0, d - Math.max(0, ab - von)); return Math.min(ohnePause(rest), ...[361, 541, 600].filter((x) => x > rest && x <= d).map(ohnePause)) } } }
  c.window = c; vm.createContext(c); vm.runInContext(`${teil('const KOSTEN = (() => {')}\n${teil('const ANFAHRT = window.ANFAHRT = (() => {')}\n${teil('const VORAUSK = (() => {')}\nthis.X = { KOSTEN, ANFAHRT, VORAUSK }`, c); return c.X
}
const wieSeite = (b) => { const X = seite(b), k = X.KOSTEN.von(X.ANFAHRT.nurErreichbar(b.woche.opt[0])); return { euro: k.eur, km: k.km, ohneKm: k.U[0], ohnePreis: k.U[1], ohneBett: k.U[2], ohneWechsel: k.U[3] } }

describe('Fristen, Mehrkosten, Erfahrung, Autopilot : die Zahl der Stadt', () => {
  it('Mehrkosten : jede Rechnung wie die Seite, auch mit Lücken, Bett, Standardpreis und einem Weg, der zu weit ist', () => {
    for (const kern of [KERN0, { ...KERN0, km: [], kmMatrix: [] }, { ...KERN0, standard: {}, nacht: [] }, { ...KERN0, tarif: { regel: 'km_satz', kmSatz: 0.3 } }, { ...KERN0, tarif: {} }, { ...KERN0, geldSicht: false }, { ...KERN0, km: [], naechste: { kern: { p: [0, 1, 2, 3], km: [['P2', 1, 90]], kmMatrix: [['P0', 0, 12]], nacht: [[0, 70]] } } }]) { const b = welt({ kern }); expect(kostenVon(woche.opt[0].wahl, b)).toEqual(wieSeite(b)) }
    // so kommt es wirklich an : die Person trägt eine Fahrt ohne Fahrzeit ({ min: null }) ; dann zählt die Entfernung, wie auf der Seite
    for (const min of [null, 0, 40, 900]) { const w = { ...woche, opt: [{ ...woche.opt[0], wahl: WAHL.map((x) => ({ ...x, bes: x.bes.map((q) => ({ ...q, fahrt: { min } })) })) }] }, b = welt({ woche: w }); expect(kostenVon(w.opt[0].wahl, b), String(min)).toEqual(wieSeite(b)); if (min == null) expect(kostenVon(w.opt[0].wahl, b).km).toBe(560) }
    const b = welt(); expect(kostenVon(woche.opt[0].wahl, b)).toMatchObject({ km: 560, ohneKm: 0, ohneBett: 1 })   // Ada zweimal 2 × 30 km, Bo mit Bett 220 km ; Cy käme erst nach dem Ende (700 km) : nicht gerechnet
  })
  it('Fristen : dieselbe Zahl für heute und für 7 Tage', () => {
    for (const b of [welt(), welt({ kom: null }), welt({ woche: { gelesen: true, woche: [], opt: [] }, D2: { ...D2, f: [] } })]) { const V = seite(b).VORAUSK, z = fristenZahl(b, b.woche); expect([z.heute, z.woche]).toEqual([V.liste(0).length + V.liste(1).length, V.liste(2).length]); expect(z.vorbei).toBe(4) }
  })
  it('die Antwort trägt Zahl, Sinn und was fehlt ; ohne Lesung keine Null', () => {
    an(); expect(wertAntwort('motor_erfahrung', welt())).toMatchObject({ zahl: 3, motor: 7, satz: 'Erfahrung: 3 Personen sagen oft ab, antworten spät.', zusatz: ['Der Plan braucht zwei davon.'].map((t) => t.replace('zwei', '2')) })
    expect(wertAntwort('motor_autopilot', welt())).toMatchObject({ zahl: 8, satz: 'Autopilot: 8 Aufträge warten auf ein Ja.' })
    const leer = welt({ kern: { ...KERN0, km: [], kmMatrix: [] } }); expect(wertAntwort('motor_mehrkosten', leer)).toMatchObject({ zahl: 85, satz: 'Mehrkosten: mindestens 85 € für den empfohlenen Plan.', luecken: ['4 Entfernungen fehlen.'] })
    for (const [id, m] of [['motor_fristen', { D2: { f: [] } }], ['motor_fristen', { woche: null }], ['motor_mehrkosten', { fahrt: null }], ['motor_mehrkosten', { woche: null }], ['motor_erfahrung', { ged: null }], ['motor_autopilot', { ged: null }]]) { const r = wertAntwort(id, welt(m)); expect(r.zahl, id).toBe(null); expect(r.grund).toMatch(/^nicht gelesen/) }
    expect(Object.keys(FAKTEN)).toEqual(['fristen', 'mehrkosten', 'erfahrung', 'autopilot'])
  })
  it('ein Profil ohne Beträge bekommt Kilometer, nie einen Betrag', () => { an(false); const r = wertAntwort('motor_mehrkosten', welt({ k: 'fg' })); expect(r.satz).toMatch(/ km /); expect(JSON.stringify(r)).not.toContain('€') })
})
describe('die Frage', () => {
  const k = { drole: 'chefin' }, F = { motor_mehrkosten: ['Wie hoch sind die Mehrkosten?', 'Was kostet der beste Plan?', 'Was kostet der beste Plan diese Woche?'], motor_autopilot: ['Was wartet beim Autopiloten auf ein Ja?', 'Was wartet beim Autopiloten auf mein Ja?', 'Wie viele Aufträge warten beim Autopiloten?'], motor_erfahrung: ['Wer sagt oft ab?', 'Wer antwortet immer zu spät?'], motor_fristen: ['Welche Fristen laufen heute ab?', 'Was wird in den nächsten 7 Tagen fällig?', 'Was ist heute fällig?'] }
  it('geht an die Stadt, und kein anderer Leser deutet sie um ; aus : wie gestern', () => {
    for (const [id, l] of Object.entries(F)) for (const t of l) { an(); expect((zwillingFragt(t, k) || {}).q, t).toEqual({ art: 'zahl', id }); expect(hatEineRechnung(t, k), t).toBe(true); an(false); expect(((frageLesen(t) || {}).id || ''), t).not.toMatch(/^motor_/) }
    an(); for (const t of ['Was ist der beste Plan für diese Woche?', 'Was kostet Projekt Zwei?', 'Wer sagt morgen ab?', 'Wer hat heute abgesagt?', 'Welche Rechnungen sind überfällig?', 'Was heißt Mehrkosten?']) expect((frageLesen(t) || {}).id || '', t).not.toMatch(/^motor_/)
  })
  it('die Antwort öffnet genau dieses Instrument ; der Stand der Stadt füllt, was Wily allein nicht liest', async () => {
    an(); const q = frageLesen('Welche Fristen laufen heute ab?'), voll = welt({ woche: undefined }), arm = { ...voll, D2: { f: [] } }, rechne = async (f) => (f.art === 'woche' ? woche : null)
    const b = await mitOffen(q, arm, rechne, async () => voll), r = await antwortAus(q, b, rechne, { heute: TAG }); expect(r.saetze[0].text).toMatch(/^Fristen: \d+ Sachen bis heute Abend fällig\.$/); expect(r.gesten[0].ziel).toEqual({ motor: 5 })
    const ohne = await antwortAus(q, await mitOffen(q, arm, rechne, async () => null), rechne, { heute: TAG }); expect(ohne.saetze[0].text).toMatch(/nicht gelesen/); an(false); expect(await mitOffen(q, arm, rechne)).toBe(arm)
  })
})
