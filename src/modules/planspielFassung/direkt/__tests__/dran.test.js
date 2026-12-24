import { describe, it, expect } from 'vitest'
import { dranBauen, dranFuerFall, hand, uebergaben, vertretungHeute } from '../dran.js'
import { dranSeite } from '../dranSeite.js'
import { teil } from '../teile/dran.js'
import { teilFehler } from '../lauf.js'
import { anlassNamen } from '../../../tagesbericht/anlassName.js'
import { kurzHash } from '../../../zwillingZustand/kurzHash.js'
const T = (id, rolle, status, mehr = {}) => ({ id, besitzerRolle: rolle, status, titel: 'Tun ' + id, createdAt: '2026-03-02T07:00:00Z', ...mehr })
/** Ein erfundener Ablauf mit drei Schritten: Fuhrpark, Material, Verwaltung. */
const ablauf = (st, mehr = {}) => { const P = ['fuhrpark', 'material', 'verwaltung'], schritte = P.map((p, i) => ({ nr: i + 1, titel: 'Schritt ' + (i + 1), profil: p }))
  return { kette: { id: 'k1', eroeffnetRolle: 'fuhrpark', eroeffnetAm: '2026-03-02T06:00:00Z', kontext: { anlass: 'uebung', folge: { modell: { name: 'Übung' }, schritte } }, schritte: [], ...mehr },
    lage: P.map((p, i) => ({ nr: i + 1, titel: 'Schritt ' + (i + 1), stand: st[i] ? 'offen' : 'wartet', aufgabe: st[i] ? T('kette:k1:folge_' + (i + 1), p, st[i], st[i] === 'erledigt' ? { erledigtAm: `2026-03-0${i + 2}T09:00:00Z`, statusVerlauf: [{ von: 'offen', nach: 'erledigt', wer: 'Übung ' + p, ts: `2026-03-0${i + 2}T09:00:00Z` }] } : {}) : null })) } }
const regler = (weg = {}) => ({ matrix: ['fuhrpark', 'material', 'verwaltung', 'qm'].map((p) => ({ profil: p, abwesend: p in weg, vertretung: weg[p] ?? 'chefin' })) })
const bau = (o) => dranBauen({ ketten: [], aufgaben: [], regler: regler(), heute: '2026-03-04', ...o })

describe('planspielFassung · direkt · wer ist dran (K5)', () => {
  it('ein Schritt wird erledigt: Die Hand geht einmal an das nächste Profil, mit Uhrzeit und Person', () => {
    const vor = bau({ ketten: [ablauf(['offen'])] }), nach = bau({ ketten: [ablauf(['erledigt', 'offen'])] })
    expect(vor.vorgaenge[0]).toMatchObject({ dran: 'fuhrpark', schritt: 1, von: 3, vorher: null }); expect(nach.vorgaenge[0]).toMatchObject({ dran: 'material', schritt: 2, vorher: 'fuhrpark', seit: '2026-03-02T09:00:00.000Z' })
    expect(nach.wechsel).toEqual([{ t: '2026-03-02T09:00:00.000Z', von: 'fuhrpark', nach: 'material', was: 'Schritt 1', wer: 'Übung fuhrpark', id: 'k1' }])
    expect(uebergaben(vor, nach)).toEqual([{ id: 'k1', art: 'weiter', von: 'fuhrpark', nach: 'material', titel: 'Schritt 2' }]); expect(uebergaben(nach, nach)).toEqual([])
  })
  it('Abwesenheit: Die Vertretung ist dran, das Profil bleibt der Träger ; bei der Rückkehr geht die Hand zurück', () => {
    const da = bau({ ketten: [ablauf(['offen'])] }), weg = bau({ ketten: [ablauf(['offen'])], regler: regler({ fuhrpark: 'material' }) })
    expect(weg.vorgaenge[0]).toMatchObject({ dran: 'material', rolle: 'fuhrpark', fuer: 'fuhrpark' }); expect(weg.jeProfil).toEqual({ material: { offen: 1, blockiert: 0, vertretung: 1 } })
    expect(uebergaben(da, weg).map((x) => [x.art, x.von, x.nach])).toEqual([['vertretung', 'fuhrpark', 'material']]); expect(uebergaben(weg, da).map((x) => [x.art, x.von, x.nach])).toEqual([['zurueck', 'material', 'fuhrpark']])
  })
  it('abwesend ohne Vertretung: Niemand wird erfunden, der Grund steht da', () => { expect(hand('fuhrpark', vertretungHeute({ regler: { matrix: [{ profil: 'fuhrpark', abwesend: true, vertretung: null }] } }))).toMatchObject({ dran: 'fuhrpark', fuer: null, offen: 'abwesend, ohne Vertretung' }) })
  it('die Vertretung selbst sieht es über ihren eigenen Stand, ohne die Tabelle der Leitung', () => { const v = vertretungHeute({ meinZwilling: { antwort: { vertretung: { ich_vertrete: [{ profil: 'fuhrpark' }] } } }, profil: 'material' }); expect(hand('fuhrpark', v)).toMatchObject({ dran: 'material', fuer: 'fuhrpark' }) })
  it('blockiert, fertig, neu', () => {
    const a = bau({ ketten: [ablauf(['blockiert'])], aufgaben: [T('a1', 'qm', 'offen')] }), b = bau({ ketten: [ablauf(['erledigt', 'erledigt', 'erledigt'])], aufgaben: [T('a1', 'qm', 'erledigt'), T('a2', 'material', 'zugewiesen')] })
    expect(a.vorgaenge.find((x) => x.id === 'k1').stand).toBe('blockiert'); expect(uebergaben(a, b).map((x) => [x.id, x.art, x.nach])).toEqual([['a2', 'neu', 'material'], ['a1', 'fertig', null], ['k1', 'fertig', null]])
  })
  it('eine Aufgabe eines Ablaufs zählt nicht doppelt, Abgebrochenes gar nicht', () => { const d = bau({ ketten: [ablauf(['offen'])], aufgaben: [T('kette:k1:folge_1', 'fuhrpark', 'offen')] }); expect(d.vorgaenge.map((x) => x.id)).toEqual(['k1']); expect(bau({ ketten: [ablauf(['offen'], { abgebrochen: true })] }).vorgaenge).toEqual([]) })
  it('nicht gelesen: keine Zahl, keine erfundene Übergabe', () => {
    const gut = bau({ ketten: [ablauf(['offen'])] }), schlecht = bau({ ketten: null, aufgaben: [], regler: null }); expect(schlecht.jeProfil).toBe(null); expect(schlecht.nichtGelesen).toEqual(['Laufende Abläufe', 'Vertretung']); expect(uebergaben(gut, schlecht)).toEqual([]); expect(uebergaben(schlecht, gut)).toEqual([]); expect(uebergaben(null, gut)).toEqual([])
  })
  it('Lohn: Der Schritt ist da, sein Inhalt nicht', () => { expect(bau({ aufgaben: [T('l1', 'lohn', 'offen', { titel: 'Geheim' })] }).vorgaenge[0].titel).toBe('Lohn, bleibt außen') })
  it('ein Fall der Stadt: über den laufenden Vorgang gemessen, sonst das eingetragene Profil mit seiner Vertretung', () => {
    const d = bau({ ketten: [ablauf(['erledigt', 'offen'])], aufgaben: [T('a1', 'qm', 'offen')], regler: regler({ qm: 'verwaltung' }) })
    expect(dranFuerFall({ zustaendig: 'fuhrpark', ablauf: { vorgang: 'k1' } }, d)).toMatchObject({ profil: 'material', gemessen: true }); expect(dranFuerFall({ zustaendig: 'chefin', aufgaben: [{ id: 'a1' }] }, d)).toMatchObject({ profil: 'verwaltung', fuer: 'qm', gemessen: true })
    expect(dranFuerFall({ zustaendig: 'qm' }, d)).toMatchObject({ profil: 'verwaltung', fuer: 'qm', gemessen: false }); expect(dranFuerFall({ zustaendig: 'material' }, null)).toBe(null)
  })
  it('ein Profil ohne Einsicht: Abwesenheit unbekannt, nicht « anwesend »', () => {
    const m = { matrix: ['fuhrpark', 'material', 'qm'].map((p) => ({ profil: p, abwesend: null, vertretung: 'chefin' })) }, mz = { vertretung: { ich_vertrete: [{ profil: 'fuhrpark', durch: 'material' }], mich_vertreten: [{ profil: 'material', durch: 'fuhrpark', heute: false }] } }
    const d = bau({ regler: m, meinZwilling: mz, profil: 'material', aufgaben: [T('a', 'fuhrpark', 'offen'), T('b', 'material', 'offen'), T('c', 'qm', 'offen')] })
    expect(d.vorgaenge.map((x) => [x.dran, x.offen])).toEqual([['material', null], ['material', null], ['qm', 'Abwesenheit für dieses Profil nicht sichtbar']]); expect(d.verdeckt).toEqual(['qm']); expect(dranFuerFall({ zustaendig: 'qm' }, d).offen).toMatch(/nicht sichtbar/)
  })
  it('für die Seite: jeder Fall mit seinem Profil, jede Übergabe mit ihrem Fall; nicht gelesen heißt null', () => {
    const vor = bau({ ketten: [ablauf(['offen'])] }), d = bau({ ketten: [ablauf(['erledigt', 'offen'])], gelesen: '2026-03-04T08:00:00.000Z' }), s = dranSeite({ faelle: [{ id: 'f1', zustaendig: 'fuhrpark', ablauf: { vorgang: 'k1' } }, { id: 'f2', zustaendig: 'qm' }], dran: { ...d, hand: uebergaben(vor, d) } })
    expect(s.f).toEqual({ f1: { profil: 'material', fuer: null, gemessen: true }, f2: { profil: 'qm', fuer: null, gemessen: false } }); expect(s.h).toEqual([{ id: 'k1', art: 'weiter', von: 'fuhrpark', nach: 'material', titel: 'Schritt 2', fall: 'f1' }]); expect(s.um).toBe('2026-03-04T08:00:00.000Z')
    expect(dranSeite({ faelle: [], dran: bau({ regler: null }) })).toBe(null); expect(dranSeite({})).toBe(null)
  })
  it('ein Ablauf aus einem Ereignis zeigt nie die Kennung: den Namen, wenn das Projekt gelesen ist, sonst die Art', () => {
    const k = ablauf(['offen']); k.kette.kontext.anlass = `zwilling:neuer_auftrag:${kurzHash('projekt:p-uebung')}`
    const namen = anlassNamen([{ id: 'p-uebung', titel: 'Dach Musterhalle', kunde: 'Muster GmbH' }]), a = (o) => bau({ ketten: [k], ...o }).vorgaenge[0].anlass
    expect(a({ namen })).toBe('Dach Musterhalle, Muster GmbH'); expect(a({})).toBe('Neuer Auftrag'); expect(bau({ ketten: [ablauf(['offen'])] }).vorgaenge[0].anlass).toBe('uebung')
  })
  it('hat die Form eines Teils', () => { expect(teilFehler(teil)).toEqual([]) })
})
