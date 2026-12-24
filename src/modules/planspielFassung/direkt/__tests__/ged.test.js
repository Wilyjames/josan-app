import { describe, it, expect } from 'vitest'
import { gedForm, istNacht, montagDerWoche } from '../form/ged.js'
import { teil } from '../bauer/ged.js'
import { teilFehler } from '../lauf.js'
import { namensSchluessel } from '../../../../lib/format.js'
import { antwortGewohnheit } from '../../../zwillingRegler/verhalten/bestaetigungRisiko.js'
const LEUTE = ['Erika Beispiel', 'Max Muster', 'Ida Probe'], D1 = { bs: [{ n: 'Testdorf' }, { n: 'Musterstadt' }], ma: LEUTE.map((n) => ({ n })) }, W = '21.12-27.12.26', nk = namensSchluessel
const wochen = Array.from({ length: 10 }, (_, i) => { const m = new Date(Date.UTC(2026, 11, 21 - 7 * i)), e = new Date(+m + 6 * 864e5), z = (n) => String(n).padStart(2, '0'); return `${z(m.getUTCDate())}.${z(m.getUTCMonth() + 1)}-${z(e.getUTCDate())}.${z(e.getUTCMonth() + 1)}.${String(e.getUTCFullYear()).slice(2)}` })
const X = (st, ts, b, u = '07:00-15:00', d = '2026-12-22', mehr = {}) => ({ st, ts, quelle: 'app', snap: { d, u, b }, ...mehr })
const conf2 = { [`${W}_${nk('Max Muster')}`]: { schichten: { 'b0:t1:p0': X('abgelehnt', '2026-12-20T10:00:00Z', 'Testdorf', '22:00-06:00') } }, [`${W}_${nk('Ida Probe')}`]: { schichten: { 'b0:t1:p0': X('abgelehnt', '2026-12-20T11:00:00Z', 'Testdorf', '22:00-06:00', '2026-12-22', { grund: 'GEHEIM' }), 'b1:t2:p0': { st: 'pendeln', ts: null } } }, [`${W}_fremde person`]: { schichten: { 'b1:t3:p0': X('bestaetigt', '2026-12-20T11:00:00Z', 'Musterstadt') } } }
wochen.slice(1).forEach((t, i) => { conf2[`${t}_${nk('Erika Beispiel')}`] = { schichten: { 'b0:t0:p0': X(i % 3 ? 'bestaetigt' : 'abgelehnt', '2026-10-10T12:00:00Z', 'Testdorf', '07:00-15:00', '2026-10-12'), 'b0:t1:p0': X(i % 2 ? 'pendeln' : 'bestaetigt', '2026-10-08T12:00:00Z', 'Musterstadt', '07:00-15:00', '2026-10-13', { quelle: 'whatsapp', stellvertretend: true }) } } })
const wa = { ...Object.fromEntries(wochen.slice(1).map((t) => [`${t}_${nk('Erika Beispiel')}`, '2026-10-08T06:00:00Z'])), [`${W}_${nk('Erika Beispiel')}`]: '2026-12-18T10:00:00Z', 'ohne:x_erika': '2026-12-18T10:00:00Z' }
const basis = { D1, namen: new Map(LEUTE.map((n, i) => [nk(n), i])), ids: new Map([['e', 0]]), schluesselVon: nk, montag: '2026-12-21', heute: '2026-12-22', schalter: { bereich: { geld: 'aus' } }, regel: {} }
const zahlen = { fakten: { n: 3, zu: 1, offen: 2, seit: '2026-12-13T09:00:00Z', ende: {} }, vor: { prognose: [['2026-12-21', 2, '1105.5', '2026-12-18T16:22:00Z']], ist: [['2026-12-14', { 1: 5, 3: null }]], korrekturen: 0 }, auftraege: { n: 1, status: {}, stufe: {}, einspruch: [['lauf_x', 'komm', 4, '2026-12-21T23:47:00Z', '2026-12-22T23:47:00Z']], ablauf: [['lauf_x', 'komm', 1]] }, regler: { n: 1, letzte: '2026-12-19T09:00:00Z', art: {}, wechsel: [['4', '2', 1]] }, uhr: { anSeit: null }, seite: { global: [4, '2026-12-14T09:00:00Z'] }, motor: { testmodus: false, stufe_max: 3 }, messung: { kommunikation: [2, 1, 0] }, ablaeufe: { lauf_x: [null, 3, 'plan'] }, vertretung: { qm: 'verwaltung' }, traeger: { qm: 2 }, entscheidungen: { ln_entscheidungen: 0, zwilling_entscheidungen: 3 } }
describe('planspielFassung · direkt · ged (Gedächtnis)', () => {
  it('die Gewohnheit der letzten 8 Wochen ist dieselbe wie die Regel der App, und diese Woche zählt getrennt', () => {
    const z = gedForm({ ...basis, conf2, wa, conf: {} }), g = antwortGewohnheit({ conf2, waState: wa, name: 'Erika Beispiel', vorMs: Date.UTC(2026, 11, 21) }); expect(z.p[0].g8).toEqual([g.wochen, g.antworten, g.abgelehnt, g.unsicher, g.mitVersand, g.spaet]); expect(g.wochen).toBe(8); expect(z.p[0].dw).toEqual([0, 0, 0]); expect(z.p[0].oa).toBe(1); expect(z.p[1].dw).toEqual([1, 1, 0]); expect(z.p[0].n).toBe(18)
  })
  it('ein Platz, den zwei ablehnen, ist einer; ohne Schnappschuss ist Tag und Baustelle nicht gelesen; Unbekannte zählen als ohne Platz', () => {
    const z = gedForm({ ...basis, conf2, wa, conf: { [`${W}_${nk('Max Muster')}`]: '2026-12-20|whatsapp' } }); expect(z.g.mehrfach).toEqual([['22.12.2026', 0, 1, 2, 0, [1, 2]]]); expect([z.g.mehrfachZahl, z.g.ohne, z.g.personen]).toEqual([1, 1, 3]); expect(z.g.einmal + z.g.mehrfachZahl).toBe(z.g.dannBesetzt + z.g.bliebOffen); expect(z.p[2].abs).toContainEqual([null, null, -1, 0, 'u']); expect(z.p[1].abs[0]).toEqual(['20.12.2026', '22.12.2026', 0, 1, 'a']); expect(z.g.wb).toEqual({ n: 1, app: 0, whatsapp: 1 }); expect(z.g.versand.n).toBe(10); expect(z.g.wochen.reduce((a, w) => a + w[1], 0)).toBe(z.g.n)
    expect(JSON.stringify(z)).not.toMatch(/GEHEIM|Erika|Muster|Ida/i)
  })
  it('der Autopilot: Stufe, Obergrenze und Bereich je Fall; Titel statt Kennung; eine gelesene, leere Uhr ist nicht eingetragen ; ohne Uhr: nicht gelesen', () => {
    const z = gedForm({ ...basis, zahlen, titelVon: () => 'Aufgabe bearbeiten', faelle: [{ id: 'f1', zustaendig: 'qm', ablauf: { id: 'lauf_x', art: 'läuft', schritt: 1, von: 4, gemessen: true, schritte: [{ stand: 'fertig' }, { stand: 'jetzt', stufe: 2 }] } }, { id: 'f2', zustaendig: 'lohn', ablauf: null }] }).auto
    expect(z.fall).toEqual({ f1: ['lauf_x', 'läuft', 1, 4, 2, null, 3, 'plan', 'qm', 1], f2: [null, null, null, null, null, null, null, null, 'lohn', 0] }); expect(z.auftraege.einspruch[0]).toEqual(['Aufgabe bearbeiten', 'komm', 4, '22.12.2026, 00:47', '23.12.2026, 00:47', '2026-12-23T00:47']); expect(z.uhr.anSeit).toBe('nicht eingetragen'); expect(z.uhr.letzterLauf).toBe('noch kein Durchgang'); { const { uhr: _u, ...ohne } = zahlen; expect(gedForm({ ...basis, zahlen: ohne, titelVon: () => '' }).auto.uhr.anSeit).toBe('nicht gelesen') } expect(z.regler).toMatchObject({ tag: '19.12.2026', wechsel: [[4, 2, 1]] }); expect(z.bereich28).toEqual({ kommunikation: [2, 1, 0, null, null], geld: [0, 0, 0, null, null] }); expect(z.motor.testmodus).toBe(false); expect(z.profile.qm).toEqual([2, null, null, 'verwaltung'])
  })
  it('eine vorbei gegangene Einspruchsfrist läuft nicht mehr; am Ende selbst ist sie vorbei', () => {
    const a = (b) => ['lauf_x', 'komm', 4, '2026-12-21T09:00:00Z', b], Z = { ...zahlen, auftraege: { ...zahlen.auftraege, n: 3, status: { einspruch_frist: 3 }, einspruch: [a('2026-12-22T08:00:00Z'), a('2026-12-22T10:00:00Z'), a('2026-12-22T10:00:01Z')] } }, jetzt = Date.parse('2026-12-22T10:00:00Z')
    const z = gedForm({ ...basis, zahlen: Z, jetzt }).auto.auftraege; expect(z.status).toEqual({ einspruch_frist: 1, einspruch_vorbei: 2 }); expect(z.einspruch).toHaveLength(1); expect(z.vorbei.map((x) => x[4])).toEqual(['22.12.2026, 09:00', '22.12.2026, 11:00'])
    expect(gedForm({ ...basis, zahlen: Z, jetzt: jetzt - 864e5 }).auto.auftraege).toMatchObject({ status: { einspruch_frist: 3 } })
  })
  it('was fehlt, ist null mit Grund; gelesen und leer bleibt 0', () => {
    const z = gedForm({ ...basis, gruende: { zahlen: 'nur für die Geschäftsführung' } }); expect([z.g, z.ent.unterkunft, z.fakten, z.vor, z.auto]).toEqual([null, null, null, null, null]); expect(z.ng).toEqual([['antworten', 'nicht gelesen'], ['zwilling', 'nur für die Geschäftsführung'], ['unterkunft', 'nicht gelesen']])
    const l = gedForm({ ...basis, conf2: {}, conf: {}, wa: {}, uk: [], zahlen }); expect([l.g.n, l.g.med, l.ent.unterkunft.n, l.ng]).toEqual([0, null, 0, undefined]); expect([l.ent.leer, l.ent.voll]).toEqual([['ln_entscheidungen'], [['zwilling_entscheidungen', 3]]]); expect(l.vor.ist).toEqual([['14.12.2026', [5, null, null, null, null, null, null]]]); expect(l.vor.prognose[0][3]).toBe('18.12.2026, 17:22')
    expect(gedForm({ ...basis, conf2, wa: null, conf: null }).g).toMatchObject({ wb: null, versand: { n: null, ohneAntwort: null } })
  })
  it('Nacht, Wochen über Neujahr, Form des Vertrags', () => { expect(['22:00-06:00', '20:30-23:00', '07:00-15:00', ''].map(istNacht)).toEqual([true, true, false, null]); expect(montagDerWoche('28.12-03.01.27')).toBe('2026-12-28'); expect(teilFehler(teil)).toEqual([]) })
  it('erkennt den Ablauf eines Falls auch in der Schreibweise der Datenbank (sonst heißt es „Stufe nicht gelesen“)', () => {
    const f = (id, ablauf) => ({ id, zustaendig: 'einsatzleiter', ablauf: { id: ablauf, art: 'Katalog', schritt: 1, von: 2, schritte: [{ stand: 'jetzt', stufe: null }] } })
    const z = gedForm({ ...basis, titelVon: (a) => a, zahlen: { ...zahlen, ablaeufe: { 'D1.app.ersatzKette': [null, 1, 'plan'], 'fahrgemeinschaft.ablauf.pflege': [3, 3, 'res'] } }, faelle: [f('a', 'd1_app_ersatz_kette'), f('b', 'fahrgemeinschaft_ablauf_pflege'), f('c', 'gibt_es_nicht')] }).auto.fall
    expect(z.a.slice(5, 8)).toEqual([null, 1, 'plan']); expect(z.b.slice(5, 8)).toEqual([3, 3, 'res']); expect(z.c.slice(5, 8)).toEqual([null, null, null])
  })
})
