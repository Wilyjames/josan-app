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
