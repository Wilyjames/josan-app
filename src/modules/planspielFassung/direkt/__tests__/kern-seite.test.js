// Le `kern.js` de la page (bâti depuis l'app) donne-t-il les nombres de l'app, avec le monde de Z_kern et les clés de l'app ?
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import fs from 'node:fs'
import vm from 'node:vm'
import { kernBauen } from '../../../../../scripts/planspiel-fassung/kern-bauen.mjs'
import { KERN_SCHALTER, KERN_IMMER, kernSchalter } from '../kern/schalter.js'
import { kernWelt, scheinZeiten } from '../kern/welt.js'
import { _readFromFuerBank, readFromKarte } from '../../../../data/backendFlag.js'
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from '../../../v2/anschluss/werkzeugTor.js'
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from '../../../fuhrpark/logic.js'
import { sitzplaetze } from '../../../fahrgemeinschaft/logic.js'
import { weltLesen, scheinVon } from '../../../planspiel1215/host/plan1222/simkern/lesen.js'
import { fahrzeugePruefen } from '../../../v2/ressourcen/fahrzeug.js'
import * as lesenSeite from '../kern/lesen-seite.js'
import { schalterLeserSetzen } from '../../../../lib/schalterKarte.js'
import { rechnen } from '../../../planspiel1215/host/plan1222/simkern/index.js'
import { voll, DI, MI, MO, SO, IDS, KARTE } from '../../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js'

// ni une clé de l'app, ni une question de calcul : des magasins, des signaux, et des vues de rôle ou de style que ce calcul ne lit pas
const KEINE = /^(state|tor|app|rm|stoerung|gf|rechte|rollen):/, ANDERE = new Set(['ma:klare_worte_1225', 'zwilling:entscheidungen_einsatzleitung_1223', 'zwilling:nach_planspiel_1223', 'josan:wily_plattform_1224', 'josan:wily_startseite_1224', 'fuhrpark:team_sicht', 'lohn:teamleiter_lesen', 'projekte:nachtrag_terrain_1208', 'josan:wily_plattform_1224', 'josan:wily_startseite_1224', 'ma:klare_worte_1225' /* nur Wörter, keine Rechnung */])   // die letzten beiden: nur der Rahmen der App, keine Rechnung
const alleAn = Object.fromEntries(KERN_SCHALTER.map((k) => [k, /^(funktion|plan|plansperre)\.|av02/.test(k) ? 'ein' : 'an']))
let bau, KERN
beforeAll(async () => { bau = await kernBauen(); KERN = vm.runInNewContext(bau.code + ';KERN', { Intl, Date, Map, Set, TextEncoder, console }); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze }) }, 60000)
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren() })

const zahlen = (r) => JSON.parse(JSON.stringify(r.gelesen ? { v: r.lage.vorher, d: r.lage.danach, kette: r.kette, ohne: r.ohneOption, o: r.optionen.map((o) => [o.titel, o.satz, o.minutenGerettet, o.minutenSicher, o.minutenOffen, o.warum, o.schritte.map((s) => s.text)]) } : r.grund))
function beide(karte, ereignis, opt, mehr) {
  _readFromFuerBank(karte); const st = voll(mehr), w = weltLesen(st, [MO]), jetzt = KERN.berlinMinuten(DI, '06:00'), namen = Object.fromEntries(w.namen); expect(w.gelesen).toBe(true)
  const roh = { welt: { ...w.welt, schalter: kernSchalter(readFromKarte()) }, namen, fremd: w.fremd, schein: scheinZeiten(IDS, (id, t) => scheinVon(st, t)(id), [...w.welt.engagements.map((e) => e.segment.bis), KERN.berlinMinuten(SO, '23:59')]), mehrdeutig: [...w.mehrdeutig], nichtGelesen: w.nichtGelesen }
  // les identifiants gardent leur ordre : p1 … → p000 …
  const Z = JSON.parse(JSON.stringify(kernWelt(roh, { heute: DI, jetzt, wk: 'x', haeuser: { ma: IDS.map((n) => ({ n })), bs: [] }, kennung: {}, stamm: IDS.map((id) => ({ id })), tarif: {} })))
  const kurz = (id) => 'p' + String(Z.p.indexOf(IDS.indexOf(id))).padStart(3, '0')
  KERN.weltSetzen({ welt: Z.welt, fremd: Z.fremd, schein: Z.schein, mehrdeutig: Z.mehrdeutig, nichtGelesen: Z.nichtGelesen, namen: new Map(Z.p.map((m, r) => ['p' + String(r).padStart(3, '0'), namen[IDS[m]]])) })
  const E = { heute: DI, jetzt, wege: null, gruppen: null, huellen: null, ln: null, katalog: null }
  return [zahlen(rechnen({ ...E, stand: st }, ereignis ? [{ art: 'ausfall', personId: ereignis, von: MI, bis: SO }] : [], opt)), zahlen(KERN.rechnen({ ...E, stand: { weeks: [{ tag: 'x' }] } }, ereignis ? [{ art: 'ausfall', personId: kurz(ereignis), von: MI, bis: SO }] : [], opt))]
}
describe('planspielFassung · direkt · kern.js der Seite', () => {
  it('jeder Schalter, den die gebauten Dateien nennen, steht in der Liste (sonst rechnet die Seite anders als die App)', () => {
    const da = new Set()
    for (const d of bau.dateien) { if (!/^src\//.test(d)) continue; for (const m of fs.readFileSync(d, 'utf8').matchAll(/(["'`])([a-z][a-z0-9_]*:[a-z][a-z0-9_]{3,}|(?:funktion|plan|plansperre)\.(?:sipo|sperre|je_|haupt_)[a-z0-9_]*)\1/g)) if (!KEINE.test(m[2]) && !ANDERE.has(m[2])) da.add(m[2]) }
    expect([...da].filter((k) => !KERN_SCHALTER.includes(k))).toEqual([]); expect(KERN_SCHALTER.filter((k) => !da.has(k))).toEqual([])
  })
  it('in der Seite sind keine Namen, keine Adresse und keine Umgebung verbaut', () => { expect(bau.code).not.toMatch(/import\.meta|supabase\.co|sb_publishable|https?:\/\/(?!www\.w3\.org)/) })
  for (const [name, karte] of [['alle Schalter aus', KARTE], ['alle Schalter an', { ...KARTE, ...alleAn }]]) {
    for (const p of IDS) it(`${name}: fällt ${p} aus, rechnen Seite und App dasselbe`, () => { const [a, s] = beide(karte, p, { anzahl: 3 }); expect(s).toEqual(a) })
    it(`${name}: die ganze Woche`, () => { const [a, s] = beide(karte, null, { umfang: 'alle', anzahl: 3 }); expect(s).toEqual(a); expect(typeof a).toBe('object') })
  }
  it('im Warum steht ein Name, nie die Kennung', () => {
    const r = IDS.map((p) => beide(KARTE, p, { anzahl: 3 }, { verf: Object.fromEntries(IDS.map((id) => [id, { [MI]: '' }])) })), t = r.flatMap(([, s]) => s.o.flatMap((o) => o[5])).join(' '); for (const [a, s] of r) expect(s).toEqual(a)
    expect(t).toMatch(/noch zu bestätigen: Person p\d \(/); expect(t).not.toMatch(/[:;] p\d+ \(/i)
  })
  it('ohne Schalter in Z_kern stünde die Seite auf „aus“: die Übergabe wirkt', () => {
    _readFromFuerBank({ ...KARTE, ...alleAn }); expect(Object.keys(kernSchalter(readFromKarte())).length).toBe(KERN_SCHALTER.length); expect(kernSchalter({ fremd: 'an' })).toEqual({})
  })
  it('ein Fahrzeug dient einem Einsatz je Zeitpunkt: in der Seite gilt das immer, auch wenn der Schalter der App aus ist', () => {
    expect(KERN_IMMER).toEqual({ 'fix:v2_fahrzeug_kette_1223': 'an' }); expect(Object.keys(KERN_IMMER).every((k) => KERN_SCHALTER.includes(k))).toBe(true)
    // drei Fahrzeuge, eine Woche Tag und Nacht : jede Schicht berührt die nächste, die ganze Woche ist eine Kette
    const T = 1440, bedarfe = Array.from({ length: 21 }, (_, i) => ({ engagementId: 's' + i, baustelle: 'A', segment: { von: i * T / 3, bis: i * T / 3 + 510 }, personen: 1, personIds: ['p' + i], fahrer: [{ personId: 'p' + i, fuehrerschein: 'gueltig' }] }))
    const fahrzeuge = ['v1', 'v2', 'v3'].map((id) => ({ id, typ: 'fahrzeug', verfuegbar: [{ von: 0, bis: 9 * T }], eigenschaften: { status: 'verfuegbar', sitze: 4 } })), offen = (p) => p({ bedarfe, fahrzeuge }).verdikte.filter((v) => v.zustand === 'nicht_moeglich').length
    _readFromFuerBank({}); expect(offen(fahrzeugePruefen)).toBe(18); _readFromFuerBank(KERN_IMMER); expect(offen(fahrzeugePruefen)).toBe(0)
    for (const schalter of [undefined, {}, { 'fix:v2_fahrzeug_kette_1223': 'aus' }]) { lesenSeite.weltSetzen({ welt: { schalter } }); expect(offen(fahrzeugePruefen)).toBe(0) }
    schalterLeserSetzen(readFromKarte)
  })
})
