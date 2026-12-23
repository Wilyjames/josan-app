import { describe, it, expect, vi } from 'vitest'
import { abfahrtPruefen, bezugRechnen, kommende, personenIndex, teil, VORLAUF } from '../bauer/bew.js'
import { teilFehler, laufen } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { rechnen } from '../../../planspiel1215/host/plan1222/simkern/index.js'
import { weltLesen } from '../../../planspiel1215/host/plan1222/simkern/lesen.js'
import { fakten } from '../../../planspiel1215/host/plan1222/simkern/ereignisse.js'
import { aktionenNachspielen } from '../../../planspiel1215/host/plan1222/simkern/nachspielen.js'
import { gesamtPruefen } from '../../../v2/szenario/gesamt.js'
import { berlinTeile } from '../../../v2/kern/zeit.js'
import { kandidatPruefen, ENTSCHEIDUNG_PARAMETER_STANDARD as standard } from '../../../unterkunft/entscheidung.js'
import { emptyBlock } from '../../../../lib/woche.js'
import { leereZeile } from '../../../einsatzsteuerung/logic.js'
vi.mock('../../../../lib/storage.js', async (orig) => ({ ...(await orig()), sGet: async () => null }))

const M = { rechnen, weltLesen, berlinTeile, kandidatPruefen, standard, fakten, aktionenNachspielen, gesamtPruefen }
const LEUTE = ['Alba Testmann', 'Bruno Beispiel', 'Cleo Probe', 'Dario Muster'].map((name, i) => ({ id: `erfunden-${i}`, name }))
const ORTE = ['Musterstadt Gbf', 'Probeheim Strecke']
/** Une semaine inventée : [bloc, jour, heures, [[fonction, personne]…]] */
const woche = (montag, tag, liste) => {
  const blocks = ORTE.map((n, bi) => { const k = emptyBlock(); k.addr = n; for (const [b, d, u, team] of liste) if (b === bi) { k.titles[d] = n; Object.assign(k.days[d], { uhrzeit: u, kunde: 'Kunde Eins' }); for (const [fn, i] of team) { const z = leereZeile(); z.perDay[d] = { ...z.perDay[d], funktion: fn, gemeldet: LEUTE[i].name, maId: LEUTE[i].id }; k.pers.push(z) } } return k })
  return { tag, monday: `${montag}T00:00:00+01:00`, blocks }
}
const W1 = woche('2026-03-09', '09.03-15.03.26', [[0, 2, '06:00-14:00', [['150 SA', 0], ['100 SI', 1], ['100 SI', 2]]], [1, 2, '22:00-06:00', [['100 SI', 3]]]])
const W2 = woche('2026-03-16', '16.03-22.03.26', [[0, 2, '07:00-15:00', [['150 SA', 1]]]])
const stand = (weeks) => ({ weeks, week: weeks[0], sd: { mitarbeiter: LEUTE, baustellen: ORTE }, verf: {}, antraege: [], qualis: [] })
const raum = (n, d = []) => ({ n, d }), leer = [[], [], [], [], [], []]
const D1 = {
  o: [{ a: 'schicht', n: ORTE[0], b: [['Person', 'ok', '']], l: ['bs.0'] }, { a: 'schicht', n: ORTE[0], l: ['bs.0'] }, { a: 'funk', n: 'GSM-R 1', l: ['bs.0'] }],
  bs: ORTE.map((n) => ({ n, r: leer })), ma: LEUTE.map((m) => ({ n: m.name, r: leer })), fz: [{}, {}],
  achseBs: ['Auftrag', 'Team', 'Material', 'Fahrt', 'Bett', 'Einsatz'].map((n) => [n]), achseMa: [],
  h: { einsatzleitung: { r: [raum('Bedarf'), raum('Besetzung', [0])] }, unterkunft: { r: [raum('Bedarf')] }, material: { r: [raum('Anfrage'), raum('Im Lager', [2])] }, fuhrpark: { r: [raum('Anfrage beantworten'), raum('Bereit zur Übergabe')] }, berichte: { r: [raum('Nachweis einholen')] } },
}
const KENN = { 'schicht:0-2': [['einsatzleitung', 1, 0], ['wochenplan', 3, 1]], 'schicht:2026-03-02:0-2': [['wochenplan', 3, 1]] }
const um = (iso) => new Date(`${iso}:00+01:00`).getTime()
const bau = (jetzt, o = {}) => bezugRechnen(M, { stand: stand([W1, W2]), D1, KENN, mitarbeiter: LEUTE, regel: null, jetzt: um(jetzt), ...o })

describe('planspielFassung · direkt · bew (Bezugsminute)', () => {
  it('hat die Form des Vertrags', () => { expect(teilFehler(teil)).toEqual([]); expect(teil.liefert).toEqual(['Z_bew']); expect(teil.tabellen).toContain('uhr') })
  it('nimmt die nächste echte Schicht; die Uhr folgt ihr, das Ende ist ihr echtes Ende', () => {
    const b = bau('2026-03-11T03:00')
    expect(b.schicht).toMatchObject({ bs: 0, tag: '11.03.2026', von: '06:00', bis: '14:00', personen: [0, 1, 2] }); expect([b.aus, b.rolle]).toEqual([0, '150'])
    expect(b.uhr.map((x) => x[1])).toEqual(['05:39', '05:40', '05:41', '05:43', '05:44', '05:48', '05:52', '14:00', '14:02'])
    expect(b.summe.minuten).toBeGreaterThan(0); expect(b.halte).toHaveLength(6); expect(b.ankunft).toMatchObject({ belegt: false, spaetestens: '06:00' })
  })
  it('eine Schicht, deren Probe schon begonnen hätte, wird übersprungen; über Mitternacht stimmt die Uhr', () => {
    expect(bau('2026-03-11T05:40').schicht.von).toBe('06:00'); expect(VORLAUF).toBe(20)
    const n = bau('2026-03-11T05:41'); expect(n.schicht).toMatchObject({ bs: 1, von: '22:00', bis: '06:00' }); expect(n.uhr[7]).toEqual([54, '06:00'])
  })
  it('kennt die Schicht der nächsten Woche, und verwechselt sie nicht mit der gleichen Nummer dieser Woche', () => {
    const b = bau('2026-03-14T12:00'); expect(b.schicht.tag).toBe('18.03.2026'); expect(b.schicht.obj).toEqual([]); expect(b.schicht.bedingungen).toBeNull()
    expect(bau('2026-03-11T03:00').schicht).toMatchObject({ obj: [0], bedingungen: [['Person', 'ok', '']] })   // das Ding von letzter Woche ist nicht dabei
  })
  it('kein Name und keine Kennung in den Texten', () => {
    for (const j of ['2026-03-11T03:00', '2026-03-11T12:00', '2026-03-14T12:00']) { const s = JSON.stringify(bau(j)); for (const n of [...LEUTE.map((m) => m.name), ...LEUTE.map((m) => m.id), ...ORTE]) expect(s).not.toContain(n) }
  })
  it('ein Schritt ohne Person (Fahrzeug) hält nichts an und erfindet keine Person', () => {
    const o = { rang: 1, titel: 't', satz: 's', minutenGerettet: 1, minutenSicher: 0, lage: { stunden: {} }, handarbeit: [], warum: ['erfunden-3 (150)'], effekte: [], aktionen: [], schritte: [{ personId: 'erfunden-3', text: 'x' }, { fahrzeugId: 'f1', text: 'Fahrzeug' }, { personId: 'erfunden-3', text: 'Bett' }] }
    const b = bezugRechnen({ ...M, rechnen: (...a) => ({ ...rechnen(...a), optionen: [o] }) }, { stand: stand([W1]), D1, KENN, mitarbeiter: LEUTE, jetzt: um('2026-03-11T03:00') })
    expect(b.optionen[0].ma).toEqual([3]); expect(b.optionen[0].schritte).toHaveLength(3); expect(b.optionen[0].warum).toEqual(['{MA:3} (150)'])
  })
  it('eine Zusage ist keine Abfahrt: gesperrt, mit Grund, ohne Namen; ohne Fahrzeit nie offen', () => {
    for (const j of ['2026-03-11T03:00', '2026-03-11T12:00', '2026-03-14T12:00']) { const b = bau(j); expect(b.abfahrt.offen).toBe(false); expect(b.abfahrt.gruende).toContainEqual(['Fahrt', 'Fahrzeit nicht gelesen']); expect(b.ankunft.belegt).toBe(false) }
    expect(bau('2026-03-11T03:00').abfahrt.gruende[0]).toEqual(['Team', 'Kein Ersatz gefunden'])
  })
  it('jedes Urteil außer „bereit“ nennt sein Gebiet; „bereit“ lässt nur die Fahrzeit offen; ein nicht eingetragener Ersatz zählt', () => {
    const D = { stand: {}, r: { gerechnetFuer: {}, optionen: [{ aktionen: [] }] }, ereignisse: [], id: 'e', montag: '', heute: '', aus: 'x' }
    const mit = (domaene, zustand, team = 'y', abgelehnt = []) => abfahrtPruefen({ fakten: () => ({}), aktionenNachspielen: () => ({ stand: {}, abgelehnt }), weltLesen: () => ({ gelesen: true, welt: { personal: { zuteilungen: [{ engagementId: 'e', ressourceId: team }] }, fahrzeug: {}, betten: {}, material: {} } }), gesamtPruefen: () => ({ jeEngagement: [{ engagementId: 'e', zustand, domaene }] }) }, D).gruende
    const gut = { zustand: 'bereit', gruende: [] }, F = ['Fahrt', 'Fahrzeit nicht gelesen']
    expect(mit({ personal: gut, bett: null }, 'bereit')).toEqual([F])
    expect(mit({ personal: gut, bett: { zustand: 'zu_bestaetigen', gruende: [{ code: 'BETT_NACHGEWIESEN', text: '2 von 3' }, { code: 'BETT_FEHLT', text: 'Kein Bett.' }] } }, 'zu_bestaetigen')).toEqual([['Bett', 'Kein Bett'], F])
    expect(mit({ fahrzeug: { zustand: 'nicht_moeglich', gruende: [] } }, 'nicht_moeglich')).toEqual([['Fahrzeug', 'nicht möglich'], F])
    expect(mit({ personal: gut }, 'bereit', 'x')[0][1]).toMatch(/noch nicht im Wochenplan/); expect(mit({ personal: gut }, 'bereit', 'y', [{}])[0][1]).toMatch(/noch nicht im Wochenplan/)
    expect(abfahrtPruefen({}, { ...D, r: { optionen: [] } })).toEqual({ offen: false, zustand: null, gruende: [['Team', 'Kein Ersatz gefunden'], F] })
  })
  it('leere Woche: gesagt, nicht erfunden; ungelesener Plan: ein Fehler', () => {
    expect(bau('2026-03-20T12:00')).toEqual({ da: false, grund: 'In den gelesenen Wochen steht keine besetzte Schicht mehr bevor.' }); expect(() => bau('2026-03-11T03:00', { stand: null })).toThrow('nicht gelesen')
  })
  it('gleicher Name zweimal: die Kennung entscheidet, der Name allein nicht', () => {
    const zwei = [{ id: 'a', name: 'Alba Test' }, { id: 'b', name: 'Alba Test' }], nr = personenIndex([{ n: 'Alba Test' }, { n: 'Alba Test' }, { n: 'Nur Plan' }], zwei)
    expect([nr('a'), nr('b'), nr('name:alba test'), nr('name:nur plan'), nr('x', 'Fremd')]).toEqual([0, 1, -1, 2, -1]); expect(kommende({ personal: {}, engagements: [{ engagementId: 'e', segment: { von: 9 }, posten: [] }] }, 0)).toEqual([])
  })
  it('im Lauf: die Minute allein rechnet nicht neu, ein neuer Plan schon', async () => {
    let s = stand([W1, W2]); const IQ = { mitarbeiter: LEUTE }, vor = { name: 'vor', braucht: [], liefert: ['D1', 'KENN', 'IQ', 'AS'], tabellen: [], rechne: async () => ({ D1, KENN, IQ, AS: { appStand: () => s } }) }
    const lauf = async (t) => { const K = kontextNeu({ jetzt: um(t) }); const { bericht } = await laufen(K, [vor, teil]); expect(bericht[1].zustand).toBe('fertig'); return K.Z_bew }
    const a = await lauf('2026-03-11T03:00'); expect(await lauf('2026-03-11T03:05')).toBe(a); expect((await lauf('2026-03-11T05:41')).schicht.von).toBe('22:00')
    s = stand([W1, W2]); expect(await lauf('2026-03-11T03:00')).not.toBe(a)
    s = null; const K = kontextNeu({ jetzt: um('2026-03-11T03:00') }), { bericht } = await laufen(K, [vor, teil]); expect(bericht[1]).toMatchObject({ zustand: 'fehler', grund: 'Der Wochenplan ist nicht gelesen.' })
  })
})
