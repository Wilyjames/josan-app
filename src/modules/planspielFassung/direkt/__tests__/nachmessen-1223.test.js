// Zeilen 10.1 und I.5 (C2-SPERRE, 23.12.2026) : Einweisung, Fahrt und Unterkunft werden vom Planspiel selbst gelesen, mit den Regeln der App. Alles erfunden.
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest'
import { messen, ergaenzt, NACHMESSEN } from '../hilfe/nachmessen.js'
import { standBauen } from '../../../planspiel1215/host/plan1222/stunde/stand.js'

// Le monde de ce banc est au 24.12.2026 : l'horloge aussi (sinon il tombe le lendemain à minuit). Les minuteries restent vraies.
beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-24T11:00:00+01:00') }) })
afterAll(() => { vi.useRealTimers() })
const jetzt = new Date('2026-12-23T09:00:00Z')
beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'], now: jetzt }) }); afterAll(() => { vi.useRealTimers() })   // die Regel der Fahrten liest die Uhr selbst : ohne feste Uhr wird der Test am 25.12. rot
const tag = (pflicht, status = 'zu_tun') => ({ uhrzeit: '08:00 - 16:00', sid: 'T-3', z: { einweisung: { pflicht, status } } })
const LEER = {}
const woche = (d) => ({ tag: '21.12-27.12.26', monday: '2026-12-21', blocks: [{ titles: Array(7).fill('Testbau Nord'), addr: 'Musterweg 1, 10115 Berlin', days: Array.from({ length: 7 }, (_, i) => (i === 3 ? d : LEER)), pers: [{ perDay: { 3: { gemeldet: 'Mara Muster', maId: 'm1', funktion: 'Sipo' } } }] }] })
const n = (x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, v.length]))

describe('nachmessen', () => {
  beforeAll(() => { vi.useFakeTimers({ now: jetzt, toFake: ['Date'] }) }); afterAll(() => { vi.useRealTimers() })   // die Fahrgemeinschaft misst am heutigen Tag, nicht an `jetzt` : ohne feste Uhr rot ab dem 25.12.
  it('eine fällige Einweisung ist ein Fall mit Baustelle und Tag; eine erledigte ist eine echte Null', async () => {
    const a = await messen({ week: woche(tag(true)), jetzt }); expect(n(a)).toEqual({ einweisung_fehlt: 1 }); expect(a.einweisung_fehlt[0]).toMatchObject({ regel: 'einweisung_fehlt', baustelle: 'Testbau Nord', tag: '2026-12-24' })
    expect(n(await messen({ week: woche(tag(false)), jetzt }))).toEqual({ einweisung_fehlt: 0 })
  })
  it('Fahrten und Unterkünfte: gelesen und ruhig ist 0; nicht gelesen fehlt ganz', async () => {
    const w = woche(tag(false)); expect(n(await messen({ week: w, fahrten: { fahrgemeinschaften: [] }, jetzt }))).toEqual({ einweisung_fehlt: 0, fahrt_nach_planaenderung: 0 })
    for (const f of [null, {}, { fahrgemeinschaften: 'x' }]) expect(await messen({ week: w, fahrten: f, unterkunft: f, stamm: f, jetzt })).not.toHaveProperty('fahrt_nach_planaenderung')
    expect(await messen({ week: w, unterkunft: { unterkuenfte: [] }, stamm: null, jetzt })).not.toHaveProperty('unterkunft_fehlt')
    expect(await messen({ week: null, jetzt })).toEqual({})
  })
  it('ein Fahrer, der nicht mehr eingeplant ist, ist ein Fall', async () => {
    const fg = { id: 'f1', status: 'Bestätigt', datum: '2026-12-24', baustelle: 'Testbau Nord', fahrer: { name: 'Otto Weg' }, mitfahrer: [{ name: 'Mara Muster' }] }
    expect(n(await messen({ week: woche(tag(false)), fahrten: { fahrgemeinschaften: [fg] }, jetzt })).fahrt_nach_planaenderung).toBe(1)
  })
  it('ein eingetragenes Bett auf der Baustelle: gelesen und ruhig; ohne lesbare Adresse kein erfundener Fall', async () => {
    const w = woche(tag(false)), sd = (start) => ({ mitarbeiter: [{ id: 'm1', name: 'Mara Muster', start }] }), u = { unterkuenfte: [] }
    const a = await messen({ week: w, unterkunft: u, stamm: sd(''), jetzt }); expect(a.unterkunft_fehlt === undefined || a.unterkunft_fehlt.length === 0).toBe(true)
    const bett = { unterkuenfte: [{ id: 'u1', name: 'Haus Probe', baustelle: 'Testbau Nord', plaetze: 2, status: 'Aktiv', belegungen: [{ id: 'b', maId: 'm1', maName: 'Mara Muster', von: '2026-12-21', bis: '2026-12-27' }] }] }
    expect((await messen({ week: w, unterkunft: bett, stamm: sd('Fernstadt'), jetzt })).unterkunft_fehlt).toEqual([])
  })
  it('was der Bildschirm schon gemessen hat, gilt; eine nicht gelesene Liste bleibt nicht gelesen; wer den Schirm nicht hat, bekommt den Fall nicht', () => {
    const fall = { id: 'x', regel: 'einweisung_fehlt' }, je = { einweisung_fehlt: [fall] }, f = { faelle: [], regelStand: {}, am: 'a' }
    expect(ergaenzt({ ...f, regelStand: { einweisung_fehlt: 'leer' } }, je, () => true).faelle).toEqual([])
    const zu = { faelle: null, regelStand: {} }; expect(ergaenzt(zu, je, () => true)).toBe(zu); expect(ergaenzt(f, {}, () => true)).toBe(f)
    expect(ergaenzt(f, je, () => true)).toEqual({ faelle: [fall], regelStand: { einweisung_fehlt: 'leer' }, am: 'a' })
    expect(ergaenzt(f, je, () => false)).toEqual({ faelle: [], regelStand: { einweisung_fehlt: 'offen' }, am: 'a' })
  })
  it('im Stand der Stunde: vorher „nicht gelesen“, nachher eine Zahl', async () => {
    const week = woche(tag(true)), stand = (f) => standBauen({ daten: { weeks: [week] }, faelle: f.faelle, faelleAm: null, regelStand: f.regelStand, bestaetigungen: true, wirdGelesen: [], heute: '2026-12-23', jetzt, zeitraum: null }).bedingungen
    const vor = { faelle: [], regelStand: {} }, je = await messen({ week, fahrten: { fahrgemeinschaften: [] }, jetzt }), nach = stand(ergaenzt(vor, je, () => true)), alt = stand(vor), b = (l, k) => l.find((x) => x.key === k)
    for (const k of ['einweisung', 'fahrt']) expect(b(alt, k).messung.nichtGelesen).toMatch(/noch nicht geprüft/)
    expect(b(nach, 'einweisung').faelle).toBe(1); expect(b(nach, 'einweisung').messung.ist).toBeGreaterThan(0); expect(b(nach, 'fahrt').messung.ist).toBe(0)
    expect(b(nach, 'unterkunft').messung.nichtGelesen).toBeTruthy()
    expect(Object.keys(NACHMESSEN)).toHaveLength(3)
  })
})
