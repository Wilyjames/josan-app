import { describe, it, expect, vi } from 'vitest'
import { abfahrtPruefen, bettPruefen, bezugRechnen, fahrtLesen, festeFahrten, kommende, ohneAbwesenheit, personenIndex, teil, VORLAUF } from '../bauer/bew.js'
import { teilFehler, laufen } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { rechnen } from '../../../planspiel1215/host/plan1222/simkern/index.js'
import { nettoMinuten, plaetzeVon, schichtenLesen } from '../../../planspiel1215/host/plan1222/simkern/lage.js'
import { optionAnwenden } from '../../../planspiel1215/host/plan1222/optimum/weltStoerung.js'
import { fahrerSetzen, scheinVon, weltLesen } from '../../../planspiel1215/host/plan1222/simkern/lesen.js'
import { fakten } from '../../../planspiel1215/host/plan1222/simkern/ereignisse.js'
import { aktionenNachspielen } from '../../../planspiel1215/host/plan1222/simkern/nachspielen.js'
import { gesamtPruefen } from '../../../v2/szenario/gesamt.js'
import { berlinMinuten, berlinTeile } from '../../../v2/kern/zeit.js'
import { FAHRT_REGEL as fahrtRegel, fahrMinuten, vorlaufMinuten } from '../../../fahrgemeinschaft/fahrzeit.js'
import { kandidatPruefen, entfernungLesen, ENTSCHEIDUNG_PARAMETER_STANDARD as standard } from '../../../unterkunft/entscheidung.js'
import { bettenPruefen } from '../../../v2/ressourcen/betten.js'
import { emptyBlock } from '../../../../lib/woche.js'
import { leereZeile } from '../../../einsatzsteuerung/logic.js'
const speicher = vi.hoisted(() => ({ wert: {}, gefallen: false }))
vi.mock('../../../../lib/storage.js', async (orig) => ({ ...(await orig()), sGet: async () => null, sGetStand: async (k) => ({ wert: speicher.wert[k] ?? null, gefallen: speicher.gefallen || null }) }))

const M = { rechnen, weltLesen, berlinTeile, kandidatPruefen, entfernungLesen, bettenPruefen, standard, fakten, aktionenNachspielen, gesamtPruefen, berlinMinuten, fahrMinuten, vorlaufMinuten, fahrtRegel, schichtenLesen, nettoMinuten, plaetzeVon, scheinVon, fahrerSetzen, optionAnwenden }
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
  it('eine Absage, die schon in der App steht, wird nicht übersprungen: dieselbe Rechnung, als echt markiert, die anderen Tage bleiben frei', () => {
    const krank = (i, von = '2026-03-11', bis = von, mehr = {}) => ({ id: 'a', typ: 'krank', status: 'genehmigt', maId: LEUTE[i].id, name: LEUTE[i].name, von, bis, ...mehr }), mit = (...antraege) => bau('2026-03-11T03:00', { stand: { ...stand([W1, W2]), antraege } })
    const vorher = bau('2026-03-11T03:00'), b = mit(krank(0)), { ausfallEcht, ...rest } = b; expect(ausfallEcht).toBe(true); expect(rest).toEqual(vorher); expect(vorher).not.toHaveProperty('ausfallEcht')
    const zweite = mit(krank(2)); expect([zweite.ausfallEcht, zweite.aus, zweite.schicht.bs]).toEqual([true, 2, 0])   // nicht der Erste der Schicht, sondern wer wirklich fehlt
    for (const a of [krank(0, '2026-03-11', '2026-03-11', { status: 'eingereicht' }), krank(0, '2026-03-12'), krank(0, '2026-03-11', '2026-03-11', { deletedAt: 'x' }), krank(0, '2026-03-11', '2026-03-11', { typ: 'vorschuss' })]) expect(mit(a)).toEqual(vorher)
    const tage = ohneAbwesenheit({ antraege: [krank(0, '2026-03-09', '2026-03-13'), krank(1)] }, LEUTE[0].id, LEUTE[0].name, '2026-03-11', '2026-03-12').antraege; expect(tage.map((x) => [x.maId, x.von, x.bis])).toEqual([[LEUTE[0].id, '2026-03-09', '2026-03-10'], [LEUTE[0].id, '2026-03-13', '2026-03-13'], [LEUTE[1].id, '2026-03-11', '2026-03-11']])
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
    const mit = (domaene, zustand, team = 'y', abgelehnt = []) => abfahrtPruefen({ kandidatPruefen, entfernungLesen, fakten: () => ({}), aktionenNachspielen: () => ({ stand: {}, abgelehnt }), weltLesen: () => ({ gelesen: true, welt: { personal: { zuteilungen: [{ engagementId: 'e', ressourceId: team }] }, fahrzeug: {}, betten: {}, material: {} } }), gesamtPruefen: () => ({ jeEngagement: [{ engagementId: 'e', zustand, domaene }] }) }, D).gruende
    const gut = { zustand: 'bereit', gruende: [] }, F = ['Fahrt', 'Fahrzeit nicht gelesen'], N = ['Bett', 'nicht geprüft: Entfernung nicht gelesen']
    expect(mit({ personal: gut, bett: null }, 'bereit')).toEqual([F, N])
    expect(mit({ personal: gut, bett: { zustand: 'zu_bestaetigen', gruende: [{ code: 'BETT_NACHGEWIESEN', text: '2 von 3' }, { code: 'BETT_FEHLT', text: 'Kein Bett.' }] } }, 'zu_bestaetigen')).toEqual([['Bett', 'Kein Bett'], F, N])
    expect(mit({ fahrzeug: { zustand: 'nicht_moeglich', gruende: [] } }, 'nicht_moeglich')).toEqual([['Fahrzeug', 'nicht möglich'], F, N])
    expect(mit({ personal: gut }, 'bereit', 'x')[0][1]).toMatch(/noch nicht im Wochenplan/); expect(mit({ personal: gut }, 'bereit', 'y', [{}])[0][1]).toMatch(/noch nicht im Wochenplan/)
    expect(abfahrtPruefen({}, { ...D, r: { optionen: [] } })).toEqual({ offen: false, zustand: null, gruende: [['Team', 'Kein Ersatz gefunden'], F], daneben: [], fahrt: null, bett: { noetig: null, vergeben: false, gruende: ['Entfernung und Dauer unbekannt'] } })
  })
  // Schicht 06:00-14:00 am 11.03. ; Abfahrt 05:48. Personen: x fällt aus, alt war schon da, neu kommt dazu.
  const B = berlinMinuten('2026-03-11', '06:00'), ORT = ORTE[0], gut = { zustand: 'bereit', gruende: [] }
  const urteil = (wege, domaene = { personal: gut }, zustand = 'bereit', unterkuenfte = []) => abfahrtPruefen({ kandidatPruefen, entfernungLesen, bettenPruefen, fahrMinuten, vorlaufMinuten, fakten: () => ({}), aktionenNachspielen: () => ({ stand: {}, abgelehnt: [] }), weltLesen: () => ({ gelesen: true, welt: { personal: { zuteilungen: [{ engagementId: 'e', ressourceId: 'alt' }, { engagementId: 'e', ressourceId: 'neu' }] }, fahrzeug: {}, betten: { unterkuenfte }, material: {} } }), gesamtPruefen: () => ({ jeEngagement: [{ engagementId: 'e', zustand, domaene }] }) },
    { stand: {}, r: { gerechnetFuer: {}, optionen: [{ aktionen: [] }] }, ereignisse: [], id: 'e', montag: '', heute: '', aus: 'x', wege: { ab: B - 12, beginn: B, ende: B + 480, baustelle: ORT, tag: '2026-03-11', vorher: new Set(['x', 'alt']), ...wege } })
  it('Projekt ohne Zuordnung oder LV-Position hält das Team nicht auf, bleibt aber als offener Punkt sichtbar', () => {
    const km = [['neu', ORT.toUpperCase(), 40]], p = { zustand: 'zu_bestaetigen', gruende: [{ code: 'A', text: 'Projektzuordnung nicht gelesen.' }, { code: 'B', text: 'keine LV-Position' }] }
    const u = urteil({ km }, { personal: gut, projekt: p }, 'zu_bestaetigen'); expect(u).toMatchObject({ offen: true, gruende: [], zustand: 'zu_bestaetigen' }); expect(u.daneben.slice(0, 2)).toEqual([['Projekt', 'Projektzuordnung nicht gelesen'], ['Projekt', 'keine LV-Position']])
    expect(urteil({ km }, { projekt: { ...p, zustand: 'nicht_moeglich' } }, 'nicht_moeglich').offen).toBe(true); expect(urteil({}, { projekt: p }, 'zu_bestaetigen').gruende[0]).toEqual(['Fahrt', 'Fahrzeit nicht gelesen'])   // das Projekt öffnet nichts
    expect(urteil({ km }, { projekt: p, bett: { zustand: 'zu_bestaetigen', gruende: [{ code: 'BETT_FEHLT', text: 'Kein Bett.' }] } }, 'zu_bestaetigen').gruende).toEqual([['Bett', 'Kein Bett']])
  })
  it('Fahrt: erst die bestätigte Abfahrt, dann die Regel der App auf gelesene km, sonst zu', () => {
    const F = (o) => ({ status: 'Bestätigt', datum: '2026-03-11', baustelle: ORT, fahrer: { maId: 'neu' }, mitfahrer: [{ maId: 'alt' }], abfahrtZeit: '04:10', ...o }), fest = (...l) => festeFahrten({ gemeinschaften: l, fahrten: [] }, { tag: '2026-03-11', baustelle: ORT, beginn: B, berlinMinuten })
    const km = [['neu', ORT, 40]], kmMatrix = [['neu', ORT, 90]]
    expect(urteil({ fest: fest(F()), km }).fahrt).toMatchObject({ art: 'fahrgemeinschaft', minuten: 110 }); expect(fest(F({ abfahrtZeit: '23:30', abfahrtTageVorher: 1 }))[0].minuten).toBe(390)
    expect(urteil({ km, kmMatrix }).fahrt).toEqual({ art: 'anfrage', km: 40, minuten: 48, vorlauf: 63, text: 'geschätzt aus 40 km' }); expect([fahrMinuten(40), vorlaufMinuten(40)]).toEqual([48, 63]); expect(urteil({ kmMatrix }).fahrt).toMatchObject({ art: 'matrix', km: 90 })
    // nur vorgeschlagen, ohne eigene Zeit, ohne Fahrer, anderer Tag, andere Baustelle: keine bestätigte Abfahrt ; und fällt der Fahrer aus, fährt das Auto nicht
    for (const o of [{ status: 'Vorschlag' }, { status: 'Problem' }, { abfahrtZeit: '', abfahrtEmpfohlen: '04:10' }, { fahrer: null }, { datum: '2026-03-12' }, { baustelle: ORTE[1] }, { abfahrtZeit: '06:00' }]) expect(fest(F(o))).toEqual([])
    expect(urteil({ fest: fest(F({ fahrer: { maId: 'x' }, mitfahrer: [{ maId: 'neu' }] })) }).offen).toBe(false); expect(festeFahrten({ fahrten: [{ datum: '2026-03-11', baustelle: ORT, fahrerId: 'neu', abfahrtZeit: '05:00' }] }, { tag: '2026-03-11', baustelle: ORT, beginn: B, berlinMinuten })[0].minuten).toBe(60)
    for (const w of [{}, { km: [['neu', ORTE[1], 40]] }, { km: [['alt', ORT, 40]] }, { km: [['neu', ORT, 0]] }]) expect(urteil(w).gruende).toEqual([['Fahrt', 'Fahrzeit nicht gelesen'], ['Bett', 'nicht geprüft: Entfernung nicht gelesen']])
    expect(fahrtLesen(M, { personen: ['neu', 'z'], baustelle: ORT, km })).toBeNull(); expect(fahrtLesen(M, { personen: ['neu', 'z'], baustelle: ORT, km: [...km, ['z', ORT, 80]] }).km).toBe(80); expect(fahrtLesen(M, { personen: [], km })).toBeNull()
  })
  it('zu spät am Ort steht daneben; länger als die Schicht hält auf; eine gefallene Lesung wird gesagt', () => {
    expect(urteil({ km: [['neu', ORT, 40]] }).daneben).toEqual([['Fahrt', 'Ankunft voraussichtlich 36 Minuten nach Schichtbeginn']]); expect(urteil({ km: [['neu', ORT, 500]] })).toMatchObject({ offen: false, gruende: [['Fahrt', 'Die Fahrt dauert länger als die Schicht'], ['Bett', 'nötig und nicht vergeben: 500 km ≥ 400 km (einfache Fahrt), 600 min ≥ 180 min (einfache Fahrt)']] })
    expect(urteil({ km: [['neu', ORT, 40]], luecken: ['Fahrten nicht gelesen'] }).daneben).toContainEqual(['Fahrt', 'Fahrten nicht gelesen'])
  })
  it('Bett: die Regel der Unterkunft auf der gelesenen Fahrt; nötig und nicht vergeben sperrt, nicht gelesen heißt nie „nicht nötig“', () => {
    const km = (n) => [['neu', ORT, n]]; expect(urteil({ km: km(149) })).toMatchObject({ offen: true, bett: { noetig: false } })
    for (const n of [150, 160]) expect(urteil({ km: km(n) })).toMatchObject({ offen: false, bett: { noetig: true, vergeben: false }, gruende: [['Bett', `nötig und nicht vergeben: ${fahrMinuten(n)} min ≥ 180 min (einfache Fahrt)`]] })
    expect(urteil({ km: km(160) }, undefined, undefined, null).gruende).toEqual([['Bett', 'nötig, Unterkünfte nicht gelesen: 192 min ≥ 180 min (einfache Fahrt)']])
    expect(urteil({ km: km(160), regel: { kandidatAbMinuten: 240 } }).offen).toBe(true); expect(urteil({}).bett.noetig).toBeNull()
    const fahrten = [{ km: 160, minuten: 192 }], x = { fahrten, personen: ['neu'], id: 'e', baustelle: ORT, tag: '2026-03-11' }, haus = (maId) => ({ unterkuenfte: [{ id: 'u1', name: 'Haus Eins', status: 'aktiv', kapazitaet: 2, belegungen: [{ id: 'b1', maId, baustelle: ORT, von: '2026-03-10', bis: '2026-03-13' }] }] })
    expect(bettPruefen(M, { ...x, betten: haus('neu') })).toMatchObject({ noetig: true, vergeben: true }); expect(bettPruefen(M, { ...x, betten: haus('fremd') }).vergeben).toBe(false); expect(bettPruefen(M, { ...x, betten: null }).vergeben).toBe(false)
    // zu zweit zählt der schwerere Fall
    expect(bettPruefen(M, { ...x, fahrten: [{ km: 10, minuten: 12 }, null], personen: ['neu', 'z'], betten: haus('neu') }).noetig).toBeNull(); expect(bettPruefen(M, { ...x, fahrten: [null, fahrten[0]], personen: ['neu', 'z'], betten: haus('neu') })).toMatchObject({ noetig: true, vergeben: false })
  })
  it('offene Abfahrt: die Ankunft folgt der Fahrt, bleibt geschätzt und ist nie belegt', () => {
    const offen = { ...M, weltLesen: (...a) => { const W = weltLesen(...a); return { ...W, welt: { ...W.welt, fahrzeug: W.welt.fahrzeug || {}, betten: W.welt.betten || {}, material: W.welt.material || {} } } }, gesamtPruefen: (w) => ({ jeEngagement: w.engagements.map((e) => ({ engagementId: e.engagementId, zustand: 'bereit', domaene: { personal: gut } })) }) }
    const o = { rang: 1, titel: 't', satz: 's', minutenGerettet: 1, minutenSicher: 0, lage: { stunden: {} }, handarbeit: [], warum: [], effekte: [], aktionen: [], schritte: [] }
    const mit = (km) => bezugRechnen({ ...offen, rechnen: (...a) => ({ ...rechnen(...a), optionen: [o] }), aktionenNachspielen: () => ({ stand: stand([woche('2026-03-09', '09.03-15.03.26', [[0, 2, '06:00-14:00', [['150 SA', 3], ['100 SI', 1], ['100 SI', 2]]]])]), abgelehnt: [] }) }, { stand: stand([W1]), D1, KENN, mitarbeiter: LEUTE, jetzt: um('2026-03-11T03:00'), fahrt: { km } })
    const b = mit([[LEUTE[3].id, ORTE[0], 40]]); expect(b.abfahrt).toMatchObject({ offen: true, gruende: [] }); expect(b.ankunft).toEqual({ belegt: false, stand: 'geschätzt', uhr: '06:36', spaetestens: '06:00', nachBeginn: 36, grund: null }); expect(b.uhr[5][1]).toBe('05:48'); expect(b.abfahrt.empfohlen).toBe('04:57'); expect(b.uhr[6][1]).toBe('05:52'); expect(b.fahrtRegel).toEqual({ kmh: 50, puffer: 15 })
    expect(b.bett).toMatchObject({ stand: 'kein_kandidat', kandidat: false }); expect(mit([[LEUTE[3].id, ORTE[0], 160]])).toMatchObject({ abfahrt: { offen: false }, bett: { stand: 'kandidat', kandidat: true, vergeben: false, tageReichen: false }, ankunft: { uhr: null } }); expect(mit([]).bett.stand).toBe('pruefen')
    expect(mit([]).ankunft).toMatchObject({ belegt: false, stand: 'nicht gelesen', uhr: null, grund: 'Die Abfahrt ist gesperrt.' })
  })
  it('die Tatsachen dieser Schicht: Zeiten, späte Ankunft, Bedingungen; über Mitternacht läuft die Minute weiter', () => {
    const b = bau('2026-03-11T03:00'), z = b.zeit; expect(z).toMatchObject({ von: 360, bis: 840, dauer: 480, plaetze: 3, minuten: b.summe.minuten, antwort: 4, antwortA: '05:48', antwortB: '05:52' }); expect(z.gerettet).toHaveLength(481)
    expect(z.gerettet[0]).toBe(z.minuten); expect(z.gerettet[480]).toBe(0); expect(z.gerettet.every((g) => g >= 0 && g <= z.minuten)).toBe(true); expect(z.gerettet[240]).toBe(z.minuten - 3 * (nettoMinuten({ von: 0, bis: 480 }) - 240))
    expect(b.schichtBed.vor.offen).toBe(0); expect(b.schichtBed.nach.gruende.join()).toMatch(/fällt aus/); expect(b.kollegen.map((k) => k.ma)).toEqual([1, 2]); expect(b.kandidaten).toEqual([]); expect(b.hof).toMatchObject({ gesamt: 0, frei: [] })
    expect(bau('2026-03-11T12:00').zeit).toMatchObject({ von: 1320, bis: 1800, antwortA: '21:48' })
  })
  it('leere Woche: gesagt, nicht erfunden; ungelesener Plan: ein Fehler', () => {
    expect(bau('2026-03-20T12:00')).toEqual({ da: false, fahrtRegel, grund: 'In den gelesenen Wochen steht keine besetzte Schicht mehr bevor.' }); expect(() => bau('2026-03-11T03:00', { stand: null })).toThrow('nicht gelesen')
  })
  it('gleicher Name zweimal: die Kennung entscheidet, der Name allein nicht', () => {
    const zwei = [{ id: 'a', name: 'Alba Test' }, { id: 'b', name: 'Alba Test' }], nr = personenIndex([{ n: 'Alba Test' }, { n: 'Alba Test' }, { n: 'Nur Plan' }], zwei)
    expect([nr('a'), nr('b'), nr('name:alba test'), nr('name:nur plan'), nr('x', 'Fremd')]).toEqual([0, 1, -1, 2, -1]); expect(kommende({ personal: {}, engagements: [{ engagementId: 'e', segment: { von: 9 }, posten: [] }] }, 0)).toEqual([])
  })
  it('im Lauf: die Minute allein rechnet nicht neu, ein neuer Plan schon', async () => {
    let s = stand([W1, W2]); const IQ = { mitarbeiter: LEUTE }, vor = { name: 'vor', braucht: [], liefert: ['D1', 'KENN', 'IQ', 'AS'], tabellen: [], rechne: async () => ({ D1, KENN, IQ, AS: { appStand: () => s } }) }
    const lauf = async (t) => { const K = kontextNeu({ jetzt: um(t) }); const { bericht } = await laufen(K, [vor, teil]); expect(bericht[1].zustand).toBe('fertig'); return K.Z_bew }
    const a = await lauf('2026-03-11T03:00'); expect(await lauf('2026-03-11T03:05')).toBe(a); expect((await lauf('2026-03-11T05:41')).schicht.von).toBe('22:00')
    s = stand([W1, W2]); const c = await lauf('2026-03-11T03:00'); expect(c).not.toBe(a)
    speicher.wert['state:fahrgemeinschaften'] = { fahrgemeinschaften: [{ status: 'Bestätigt' }] }; expect(await lauf('2026-03-11T03:00')).not.toBe(c)
    speicher.gefallen = true; expect((await lauf('2026-03-11T03:00')).abfahrt.daneben).toContainEqual(['Fahrt', 'Fahrgemeinschaften nicht gelesen']); speicher.gefallen = false; speicher.wert = {}
    s = null; const K = kontextNeu({ jetzt: um('2026-03-11T03:00') }), { bericht } = await laufen(K, [vor, teil]); expect(bericht[1]).toMatchObject({ zustand: 'fehler', grund: 'Der Wochenplan ist nicht gelesen.' })
  })
})
