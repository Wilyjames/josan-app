import { describe, it, expect, beforeEach } from 'vitest'
import { MEM, setDemo, setGlobalDemo } from '../../../../lib/storage.js'
import { verlaufListe, setVerlaufAkteur } from '../../../../lib/verlauf.js'
import { fahrgemeinschaftenRepository, fgVorschlagRepository } from '../../../fahrgemeinschaft/repository.js'
import { unterkunftRepository, unterkunftVertragRepository } from '../../../unterkunft/repository.js'
import { befundRepository } from '../../../statistik/befunde.js'
import { notationRepository } from '../../../notation/repository.js'
import { nichtkonformitaetenRepository as nichtkonformitaetRepository } from '../../../../lib/audit/nichtkonformitaeten.js'
import { abgeleiteteSid } from '../../../../lib/schichtId.js'
import { verlaufForm } from '../teile/verlauf.js'
import { sachenAus } from '../verlaufWorte.js'
import { aktionWort, berlinZeit } from '../../../planspiel1215/lesen/fil.js'
import { kwVon } from '../kontext.js'
/* Klare Sätze, von der Tür der App bis zur Zeile der Stadt : la vraie porte écrit (magasin en mémoire), la ville lit. Monde inventé, aucun envoi. */
const W = '21.12-27.12.26', welt = { wochen: [{ tag: W, blocks: [{ titles: ['Musterstadt Gbf'] }] }], mitarbeiter: [{ id: 'ada', name: 'Ada Alt' }, { id: 'bela', name: 'Bela Neu' }], montag: '2026-12-21', heute: '2026-12-23' }, mod = { aktionWort, berlinZeit, kwVon }
const lies = (l, x = {}) => verlaufForm(l, { ...welt, ...x }, mod).ereignisse.map((e) => e.text)
/** La dernière ligne de cette sorte, lue SEULE : la phrase ne doit rien à ses voisines. */
const satz = async (aktion, x) => { const z = (await verlaufListe()).filter((e) => e.aktion === aktion).sort((a, b) => String(a.ts).localeCompare(String(b.ts))).pop(); expect(z, aktion).toBeTruthy(); return lies([z], x)[0] }
beforeEach(() => { setDemo(true); setGlobalDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: 'Max Muster', rolle: 'Einsatzleiter', drole: 'einsatzleiter' }) })

describe('Klare Sätze: die App schreibt, worum es geht', () => {
  it('Fahrgemeinschaft: Baustelle und Tag stehen in jeder Zeile', async () => {
    const [v] = await fgVorschlagRepository.speichern({ datum: '2026-12-22', baustelle: 'Musterstadt Gbf', vorschlaege: [{ datum: '2026-12-22', baustelle: 'Musterstadt Gbf', plaetze: 4, fahrer: { maId: 'ada', name: 'Ada Alt' }, mitfahrer: [{ maId: 'bela', name: 'Bela Neu' }], kmErsparnis: 10, liter: 1, betrag: 2 }] }, 'EL')
    const fg = await fahrgemeinschaftenRepository.bestaetigen({ ...v }, 'EL')
    expect(await satz('vorschlag_entfernt')).toBe('Vorschlag für eine Fahrgemeinschaft entfernt: Musterstadt Gbf, Di 22.12.')
    await fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, { maId: 'bela', name: 'Bela Neu' }, 'Bela Neu')
    expect(await satz('empfang_bestaetigt')).toMatch(/^Mitfahrt zugesagt: .*Musterstadt Gbf, Di 22\.12\./)
    await fahrgemeinschaftenRepository.statusSetzen(fg.id, 'Problem', 'EL', 'Grund')
    expect(await satz('status_gesetzt')).toBe('Stand der Fahrgemeinschaft geändert: Musterstadt Gbf, Di 22.12.')
  })
  it('Unterkunft: das Haus und der Partner', async () => {
    const u = await unterkunftRepository.anlegen({ name: 'Haus Linde', typ: 'Wohnung', plaetze: 3, adresse: 'Musterweg 3, 12345 Musterstadt' }, 'UK')
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id, partner: 'Muster Wohnen', von: '2026-12-01', bis: '', betrag: 700 }, 'UK')
    await unterkunftVertragRepository.beenden(v.id, '2027-01-31', 'UK', 'Ende der Arbeiten')
    expect(await satz('vertrag_beendet')).toBe('Vertrag beendet: Muster Wohnen')
    const sachen = sachenAus({ unterkunft: { unterkuenfte: [{ id: u.id, name: 'Haus Linde', baustelle: 'Musterstadt Gbf' }] } })
    expect(await satz('vertrag_beendet', { sachen })).toBe('Vertrag beendet: Haus Linde, Musterstadt Gbf')   // le magasin des maisons est ouvert à ce profil : la maison elle-même
  })
  it('Statistik und Abweichung: der Titel, den die erste Zeile schon nennt', async () => {
    setVerlaufAkteur({ name: 'Stefan Beispiel', rolle: 'Statistiker', drole: 'statistiker' })
    const b = await befundRepository.befundAnlegen({ baustelle: 'Musterstadt Gbf', titel: 'Kran doppelt abgerechnet', besitzerRolle: 'verwaltung', frist: '2027-01-10', nachweis: 'Eine Rechnung ist storniert.', betrag: 500, vorherWert: -1000, monat: '2026-11', belege: [{ art: 'kostenposition', id: 'KP-9' }] }, 'ST')
    await befundRepository.befundZuruecknehmen({ id: b.id, akteur: 'ST', grund: 'War ein Irrtum.' })
    expect(await satz('befund_zurueckgenommen')).toBe('Befund zurückgenommen: Kran doppelt abgerechnet, Musterstadt Gbf')
    setVerlaufAkteur({ name: 'Quirin Beispiel', rolle: 'Qualitätsmanagement', drole: 'qm' })
    const n = (await nichtkonformitaetRepository.erfassen({ herkunft: 'kontrolle', herkunftRef: 'KON-1', ziel: { art: 'baustelle', id: 'Musterstadt Gbf' }, titel: 'Absperrung fehlt', beschreibung: 'x', von: 'Max Muster', drole: 'qm' })).nichtkonformitaet
    await nichtkonformitaetRepository.sofortmassnahme({ id: n.id, text: 'Geheim-Text', von: 'Max Muster', drole: 'qm' })
    expect(await satz('nichtkonformitaet_sofortmassnahme')).toBe('Sofortmaßnahme festgehalten: Absperrung fehlt')
  })
})

describe('Vorschlag für die Bewertung', () => {
  const vor = (minuten) => notationRepository.puenktlichkeitBuchen({ mitarbeiterId: 'ada', minutenVerspaetung: minuten, refId: 'c' + minuten, baustelle: 'Musterstadt Gbf', am: '2026-12-22T23:30:00.000Z' })   // 0:30 à Berlin : le 23
  it('wer den Bildschirm Bewertung hat, liest für wen, warum, wo, wann und was er ändert', async () => {
    const p = await vor(25), n = Math.abs(p.delta); expect(p.delta).toBeLessThan(0)
    expect(await satz('notenvorschlag_erstellt', { darfBewertung: true })).toBe(`Vorschlag für die Bewertung: Ada Alt, 25 Minuten zu spät gekommen, Musterstadt Gbf, Mi 23.12. Wird er angenommen, ${n === 1 ? 'geht 1 Punkt' : `gehen ${n} Punkte`} ab`)
    await notationRepository.ereignisEntscheiden({ id: p.id, entscheidung: 'abgelehnt', begruendung: 'Der Zug fiel aus.', wer: 'Max Muster' })
    expect(await satz('notenvorschlag_entschieden', { darfBewertung: true })).toMatch(/^Vorschlag für die Bewertung abgelehnt: Ada Alt, 25 Minuten zu spät gekommen, Musterstadt Gbf, Mi 23\.12\. Die Punkte bleiben, wie sie sind$/)
  })
  it('pünktlich: ein Punkt kommt dazu', async () => { const p = await vor(0); if (p && p.delta === 1) expect(await satz('notenvorschlag_erstellt', { darfBewertung: true })).toMatch(/Ada Alt, pünktlich gekommen, .*Wird er angenommen, kommt 1 Punkt dazu$/) })
  it('alle anderen lesen nur, dass es einen gibt: kein Name, keine Baustelle, keine Zahl', async () => {
    await vor(25); const l = verlaufForm((await verlaufListe()).filter((e) => e.aktion === 'notenvorschlag_erstellt'), welt, mod).ereignisse
    expect(l[0].text).toBe('Vorschlag für die Bewertung: für wen und warum, ist für dein Profil nicht sichtbar'); expect(JSON.stringify(l)).not.toMatch(/Ada|ada|25 M|Musterstadt/)
  })
  it('alte Zeilen ohne Baustelle: gesagt wird, was da ist', () => {
    const z = (details) => lies([{ ts: '2026-12-22T09:00:00Z', domaene: 'notation', aktion: 'notenvorschlag_erstellt', akteur: 'Max Muster', rolle: 'einsatzleiter', ref: 'v1', details }], { darfBewertung: true })[0]
    expect(z({ mitarbeiterId: 'ada', quelle: 'tankbeleg_fehlt', delta: -2.5 })).toBe('Vorschlag für die Bewertung: Ada Alt, ein Tankbeleg fehlt. Wird er angenommen, gehen 2,5 Punkte ab')
    expect(z({ mitarbeiterId: 'weg', quelle: 'neu' })).toMatch(/die Person steht nicht im Verlauf, der Grund steht nicht im Verlauf/)
  })
})

describe('Klare Sätze: alte und neue Zeilen besser gelesen', () => {
  const E = (domaene, aktion, x = {}) => ({ ts: '2026-12-22T09:00:00Z', domaene, aktion, rolle: 'einsatzleiter', akteur: 'Max Muster', ref: null, details: {}, ...x }), T = (...a) => lies([E(...a)])[0]
  it('die Nummer einer Schicht wird Baustelle und Tag', () => {
    expect(T('ln', 'ln_ausnahme_gesetzt', { ref: 'aus:x', details: { sid: abgeleiteteSid(W, 0, 2), grund: 'Geheim' } })).toBe('Ausnahme für eine Leistung genannt: Musterstadt Gbf, Mi 23.12.')
    const mit = { wochen: [{ tag: W, blocks: [{ titles: ['Musterstadt Gbf'], days: [{ sid: 's-eigen' }] }] }] }; expect(lies([E('ln', 'ln_ausnahme_gesetzt', { details: { sid: 's-eigen' } })], mit)[0]).toBe('Ausnahme für eine Leistung genannt: Musterstadt Gbf, Mo 21.12.')
  })
  it('dasselbe Wort in zwei Bereichen sagt, wovon es spricht; ein Datum ist kein Name', () => {
    expect([T('fahrgemeinschaft', 'geaendert', { details: { felder: [], datum: '2026-12-22', baustelle: 'Musterstadt Gbf' } }), T('unterkunft', 'freigegeben', { details: { wer: 'Ada Alt', haus: 'Haus Linde' } })]).toEqual(['Fahrgemeinschaft geändert: Musterstadt Gbf, Di 22.12.', 'Bett wieder frei: Haus Linde, Ada Alt'])
    expect(T('koordination', 'aufgabe_erinnert', { details: { tag: '2026-12-23', anzahl: 4, aufgaben: ['a'] } })).toBe('An fällige Aufgabe erinnert: Mi 23.12., 4 Aufgaben')
  })
  it('Woche, Funktion, Nachtrag, Fall, Projektierung, Papierkorb', () => {
    expect(T('ln', 'ln_kw_wieder_geoeffnet', { details: { kw: '2026-W51' } })).toBe('Kalenderwoche wieder geöffnet: KW 51')
    expect(T('stammdaten', 'funktion_angelegt', { ref: '100', vorher: '—', nachher: '100 SI' })).toBe('Funktion angelegt: Sicherungsposten')
    expect(T('projekte', 'nachtrag_zahlung_erfasst', { ref: { nachtragId: 'n1', nr: 3 }, nachher: '900' })).toBe('Zahlungseingang zum Nachtrag erfasst: Nachtrag 3')
    expect(T('dossier', 'dossier_entschieden', { details: { faktId: 'f', nr: 12 } })).toBe('Dossier entschieden: Fall 12')
    expect(T('projektierung', 'projektierung_dossier_gespeichert', { details: { nummer: '2026-014' } })).toBe('Projektierung gespeichert: Nummer 2026-014')
    expect(T('plan', 'papierkorb_wiederhergestellt', { nachher: 'wiederhergestellt: Geheim', details: { domaene: 'plan' } })).toBe('Aus dem Papierkorb wiederhergestellt: aus dem Bereich „Wochenplan“')
    expect(T('system', 'demo_global_an')).toBe('Demo-Modus eingeschaltet: für die ganze Firma'); expect(T('chat', 'faden_archiviert', { ref: 'k' })).toBe('Unterhaltung archiviert: der Inhalt bleibt geschlossen')
  })
})

describe('ABNAHME-2: keine Zeile borgt sich etwas bei einer anderen', () => {
  const w2 = { wochen: [{ tag: W, blocks: [{ titles: ['Testdorf BÜ'] }, { titles: ['Musterstadt Gbf'] }] }] }
  let n = 0; const E = (domaene, aktion, x = {}) => ({ ts: new Date(Date.UTC(2026, 11, 22, 9, n++)).toISOString(), domaene, aktion, rolle: 'einsatzleiter', akteur: 'Erika Eins', ref: W, details: {}, ...x })
  const nimmt = (akteur, kasten) => E('plan', 'plan_kasten_uebernommen', { akteur, details: { tag: W, kasten } }), alle = (l, x = {}) => verlaufForm(l, { ...welt, ...w2, ...x }, mod).ereignisse
  it('zwei Baustellen in derselben Woche: abgegeben ohne Baustelle heißt „steht nicht im Verlauf“', () => {
    const l = alle([nimmt('Erika Eins', 'Testdorf BÜ'), nimmt('Theo Zwei', 'Musterstadt Gbf'), nimmt('Theo Zwei', 'Testdorf BÜ'), E('plan', 'plan_kasten_freigegeben', { akteur: 'Theo Zwei', details: { tag: W } }), E('plan', 'plan_kasten_freigegeben', { akteur: 'Max Drei', details: { tag: W } })])
    for (const e of l.slice(3)) { expect(e.text).toBe('Planung abgegeben: Baustelle steht nicht im Verlauf, KW 52'); expect(e.baustelle).toBeUndefined() }
  })
  it('gelöschte Zeile, kopierte Woche, halb gespeichert: nie Baustelle oder Person der Nachbarzeile', () => {
    const l = alle([nimmt('Erika Eins', 'Testdorf BÜ'), E('plan', 'aenderung_uebertragen', { details: { woche: W, baustelle: 'Testdorf BÜ', maId: 'ada' } }), E('plan', 'personenzeile_geloescht', { vorher: 'Bela Neu', details: { bi: 1, pi: 0, grund: 'x' } }), E('plan', 'woche_kopiert', { vorher: W, nachher: W }), E('plan', 'plan_halb_gespeichert', { details: { tag: W } })]).slice(2)
    expect(l.length).toBe(3); expect(JSON.stringify(l)).not.toMatch(/Testdorf|Ada/); expect(l.map((e) => e.text)).toEqual(['Personenzeile gelöscht: Baustelle steht nicht im Verlauf, KW 52', 'Woche kopiert: KW 52', 'Plan nur teilweise gespeichert: KW 52'])
  })
  it('auch bei gleicher Nummer: Baustelle, Tag und Person kommen nie aus einer anderen Zeile', () => {
    const l = alle([E('kraftstoff', 'anfrage_eingereicht', { ref: 'a9', details: { mitarbeiter: 'ada', baustelle: 'Testdorf BÜ' } }), E('kraftstoff', 'anfrage_angenommen', { ref: 'a9' })]); expect(l[1].text).not.toMatch(/Ada|Testdorf/); expect(l[1].baustelle).toBeUndefined()
  })
  it('Lohn: Name und Thema nur für den, der diese Angaben schon sieht', () => {
    const z = () => [E('stammdaten', 'mitarbeiter_geaendert', { ref: 'ada', vorher: '1', nachher: '2', details: { feld: 'telefon' } }), E('stammdaten', 'mitarbeiter_geaendert', { ref: 'ada', vorher: '1', nachher: '2', details: { feld: 'stundenlohn', name: 'Ada Alt' } })]
    const zu = alle(z())[1]; expect(zu.text).toBe('Daten einer Person geändert: der Inhalt bleibt geschlossen'); expect(JSON.stringify(zu)).not.toMatch(/Ada|ada|Lohn/)
    expect(alle(z(), { darfLohn: true })[1].text).toBe('Daten einer Person geändert: Angaben für den Lohn, Ada Alt')
  })
  it('ein Punkt nach dem Datum, ein Doppelpunkt je Satz', () => {
    const [e] = alle([E('plan', 'schicht_entfernt', { vorher: 'Ada Alt', details: { woche: W, block: 1, tag: 4, baustelle: 'Musterstadt Gbf' } })]); expect(e.text).toBe('Ada Alt aus der Schicht genommen: Musterstadt Gbf, Fr 25.12. Der Platz ist offen.')
    expect(alle([E('projekte', 'checkliste_punkt_geprueft', { ref: '2026-014' })])[0].text).toBe('Checkliste, Abzeichnung geändert: Akte 2026-014')
  })
})
