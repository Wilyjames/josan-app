// C2-ANSCHLUSS-PLAN lot 3 : ce que la page ne lisait jamais. Noms, textes et numéros INVENTÉS. En UTC et à Berlin, le même résultat.
import { describe, expect, it } from 'vitest'
import { ANSCHLUSS_NAME, IN_DER_APP, QUELLE, anschlussBauen, schichtenAus } from '../anschluss/dinge.js'
import { teil } from '../teile/anschluss.js'
import { ansichtenVon } from '../../../../lib/roles.js'

const HEUTE = '2026-03-04', MONTAG = '2026-03-02', LEUTE = [{ id: 'm0', name: 'Ada Muster' }, { id: 'm1', name: 'Ben Beispiel' }, { id: 'm2', name: 'Cleo Fremd' }]
const WOCHE = { tag: '02.03-08.03.26', monday: '2026-03-01T23:00:00.000Z', blocks: [{ titles: ['', '', 'Bau Eins', '', '', '', ''], days: [{}, {}, { anr: 'A-1', z: { sipla: 'siehe UB1-26-00077' } }, {}, {}, {}, {}], pers: LEUTE.map((m) => ({ perDay: [null, null, { gemeldet: m.name }] })) }] }
const SID = `schicht:${MONTAG}:0-2`, REF = `${WOCHE.tag}:0:2:`, alle = (x) => Object.fromEntries(Object.keys(QUELLE).map((q) => [q, x]))
const bau = (e = {}) => anschlussBauen({ weeks: [WOCHE], mitarbeiter: LEUTE, heute: HEUTE, montag: MONTAG, profil: 'chefin', stand: alle('da'), zieleSehen: true, alleAufgaben: true, ...e }, (r) => ({ lnb: 'LN-Büro', einsatzleiter: 'Einsatzleitung' })[r] || '')
const text = (r, id, k) => (r.zeilen[id] || []).filter((z) => z.k === k).map((z) => z.text), sache = (r, art) => r.dinge.filter((x) => x.o.id.startsWith(art + ':'))

describe('planspielFassung · direkt · anschluss', () => {
  it('Schichten: Montag in Berlin, Personen nach Kennung', () => { const [s] = schichtenAus([WOCHE], LEUTE); expect([s.id, s.tag, [...s.leute.keys()]]).toEqual([SID, HEUTE, ['m0', 'm1', 'm2']]) })
  it('vor Ort: wer, seit wann, wie viele von wie vielen; unterwegs und Feierabend getrennt', () => {
    const r = bau({ checkin: [{ ref: REF + 'm0', mitarbeiterId: 'm0', vorOrtAm: '2026-03-04T05:02:00Z' }] })
    expect(text(r, SID, 'vorort')).toEqual(['Ada Muster ist seit 06:02 Uhr vor Ort, 1 von 3 da.']); expect(text(r, 'mitarbeiter:m0', 'vorort')).toEqual(['Seit 06:02 Uhr vor Ort, Bau Eins.'])
    const z = bau({ checkin: [{ ref: REF + 'm0', mitarbeiterId: 'm0', vorOrtAm: '2026-03-04T05:02:00Z', feierabendAm: '2026-03-04T13:00:00Z' }, { ref: REF + 'm1', mitarbeiterId: 'm1', unterwegsAm: '2026-03-04T04:30:00Z' }] })
    expect(text(z, SID, 'vorort')).toEqual(['Ben Beispiel seit 05:30 Uhr unterwegs. Feierabend gemeldet: Ada Muster um 14:00 Uhr, 1 von 3 da.'])
    expect(text(bau({ checkin: [] }), SID, 'vorort')).toEqual([])   // niemand hat gemeldet: kein Satz, keine 0
    expect(text(bau({ checkin: [{ ref: 'andere Woche:0:2:m0', vorOrtAm: '2026-03-04T05:02:00Z' }] }), SID, 'vorort')).toEqual([])
  })
  it('Sicherungsplan: an der Schicht, die ihn nennt, und als Ding; Beispiele nie; eine Schicht außerhalb der Geltung wird gesagt', () => {
    const p = { id: 'p1', nummer: 'UB1-26-00077', strecke: '9999', zustand: 'geprueft', geltung: { von: '2026-03-01', bis: '2026-03-06', bisZeit: '18:00' } }, r = bau({ plaene: [p, { ...p, id: 'p2', beispiel: true }] })
    expect(text(r, SID, 'sipla_stand')).toEqual(['Sicherungsplan UB1-26-00077, Strecke 9999, gilt bis 06.03.2026, 18:00 Uhr, geprüft.']); expect(sache(r, 'sicherungsplan')).toHaveLength(1); expect(sache(r, 'sicherungsplan')[0].o).toMatchObject({ zustand: 'ok', links: [SID] })
    const alt = bau({ plaene: [{ ...p, geltung: { von: '2026-02-01', bis: '2026-03-03' } }] }); expect(text(alt, SID, 'sipla_stand')[0]).toMatch(/galt bis 03\.03\.2026, geprüft\. Diese Schicht liegt außerhalb der Geltung\.$/); expect(sache(alt, 'sicherungsplan')[0].orte[0]).toEqual(['projekte', 'fertig'])
  })
  it('Ziele und Aufgaben: Stand, Frist, Text; ein privater Text bleibt in der App; ohne das Recht nur die eigenen', () => {
    const e = { ziele: [{ id: 'z', titel: 'Nachweise einholen', periode: 'woche', datum: HEUTE, rolle: 'lnb', status: 'offen' }, { id: 'alt', titel: 'Alt', periode: 'tag', datum: '2026-02-01', status: 'erreicht' }], todos: [{ id: 'a', titel: 'Zugang klären', beschreibung: 'Tor drei mit dem Bahnhof klären', besitzerRolle: 'einsatzleiter', status: 'offen', deadline: '2026-03-03' }, { id: 'b', titel: 'Ersatz', beschreibung: 'Ist krank, Attest folgt', besitzerRolle: 'lnb', status: 'erledigt' }, { id: 'c', titel: 'Weg', status: 'storniert' }] }, r = bau(e)
    expect(sache(r, 'ziel').map((x) => x.o.fuenf.geplant)).toEqual(['Ziel: Nachweise einholen, Stand offen, noch 4 Tage.']); const [a, b] = sache(r, 'aufgabe').map((x) => x.o); expect(sache(r, 'aufgabe')).toHaveLength(2)
    expect(a).toMatchObject({ zustand: 'blockiert', grund: 'Offen, seit 1 Tag überfällig.', verantwortlich: 'Einsatzleitung' }); expect(a.auskunft).toEqual([{ k: 'worum', text: 'Tor drei mit dem Bahnhof klären' }]); expect(b.auskunft[0]).toMatchObject({ text: IN_DER_APP, zu: 1 })
    const nur = bau({ ...e, profil: 'einsatzleiter', alleAufgaben: false, zieleSehen: false }); expect(sache(nur, 'aufgabe').map((x) => x.o.id)).toEqual(['aufgabe:a']); expect(sache(nur, 'ziel')).toEqual([]); expect(nur.luecken).toEqual([{ haus: 'kommunikation', was: 'Ziele der Leitung', zu: true }])
  })
  it('die Aufgaben des Teamleiters stehen in seinem Haus: jetzt, später, diese Woche erledigt', () => {
    const t = (id, x) => ({ id, titel: 'Übung', besitzerRolle: 'teamleiter', status: 'offen', ...x }), r = bau({ todos: [t('a', { deadline: '2026-03-08' }), t('b', { deadline: '2026-03-09' }), t('c'), t('d', { status: 'erledigt', updatedAt: '2026-03-03T10:00:00Z' }), t('e', { status: 'erledigt', updatedAt: '2026-02-20T10:00:00Z' })] })
    expect(sache(r, 'aufgabe').map((x) => x.orte.map((o) => o.join(' ')))).toEqual([['teamleiter dran', 'kommunikation aufgabe'], ['teamleiter kommt', 'kommunikation aufgabe'], ['teamleiter dran', 'kommunikation aufgabe'], ['teamleiter fertig', 'kommunikation erledigt'], ['kommunikation erledigt']])
  })
  it('Notation, Prüfung, Planungsfall, Dossier, Akte, Tagesbericht, dringende Nachricht', () => {
    const r = bau({ notation: { stellungnahmen: [{ id: 's', baustelle: 'Bau Eins', betreff: 'Schranke stand offen', text: 'GEHEIM', status: 'offen', verursacher: ['m0', 'm1'], antworten: { m1: { text: 'GEHEIM' } } }] }, noten: [['m0', 93.5]], kontrolle: { [`${WOCHE.tag}|0|2`]: { status: 'bestaetigt', wer: 'x@y.invalid', ts: '2026-03-04T10:00:00Z' } }, faelle: [{ id: 'f', tag: WOCHE.tag, name: 'Cleo Fremd', schichtKey: 'b0:t2:p2', beschreibung: 'GEHEIM', status: 'offen', created_at: '2026-03-03T10:00:00Z' }, { id: 'g', status: 'erledigt' }],
      dossiers: [{ id: 'd', stand: 'offen', fakt: { text: 'Fahrzeug klären', schwere: 'rot' } }, { id: 'e', stand: 'erledigt', fakt: {} }], akten: { eintraege: [{ nummer: 'AKTE-2026-0001', schluessel: ['a:a-1'] }] }, berichte: { personen: [{ profil_id: 'u1', tage: [{ datum: '2026-03-03', erledigt: [{ thema: 'Planung', text: 'Liste abgeglichen' }, { thema: 'Team', text: 'Kollege krank, GEHEIM' }], geplant: [] }, { datum: HEUTE, erledigt: [], geplant: [{ thema: null, text: 'Material bestellen' }] }] }] },
      team: { nachrichten: [{ id: 'n', ts: '2026-03-04T08:00:00Z', mein: true, dringend: true, leser: 3, text: 'GEHEIM' }, { id: 'o', mein: false, dringend: true, gelesen: true, text: 'GEHEIM' }, { id: 'p', mein: true, leser: 0, text: 'GEHEIM' }], zaehler: { dispo: 4, baustelle: 6 } } })
    expect(text(r, 'mitarbeiter:m0', 'note')).toEqual(['Note 93,5 von 100, Stellungnahme fehlt.']); expect(text(r, 'mitarbeiter:m1', 'note')).toEqual(['Noch keine Note, Stellungnahme liegt vor.']); expect(sache(r, 'stellungnahme')).toEqual([])
    expect(text(r, SID, 'kontrolle')).toEqual(['Bestätigt am 04.03.2026, 11:00 Uhr.']); expect(text(r, SID, 'fall')[0]).toMatch(/^Offen für Cleo Fremd seit 03\.03\.2026\./); expect(sache(r, 'planungsfall')).toHaveLength(1); expect(sache(r, 'dossier').map((x) => x.o.zustand)).toEqual(['blockiert']); expect(text(r, SID, 'akte')).toEqual(['AKTE-2026-0001'])
    expect(text(r, 'tagesbericht:u1', 'erledigt')).toEqual(['gestern: Planung: Liste abgeglichen', `gestern: ${IN_DER_APP}`]); expect(text(r, 'tagesbericht:u1', 'geplant')).toEqual(['heute: Material bestellen'])
    expect(sache(r, 'dringend').map((x) => x.o.grund)).toEqual(['3 von 9 haben sie gelesen, 6 Personen noch nicht.']); expect(JSON.stringify(r)).not.toMatch(/GEHEIM|@|krank/); expect(r.luecken).toEqual([])
    for (const l of Object.values(r.zeilen)) for (const z of l) expect(ANSCHLUSS_NAME[z.k], z.k).toBeTruthy()
  })
  it('Durchführung und Entscheidung: ohne Motiv', () => {
    const TAG = WOCHE.tag, w = '2026-03-04T10:00:00Z'
    const r = bau({ durch: { [`${TAG}_ada muster`]: { schichten: { 'b0:t2:p0': { st: 'durchgefuehrt', akteur: 'Eva Übung', ts: w, notiz: 'Tor war offen' } } }, [`${TAG}_ben beispiel`]: { schichten: { 'b0:t2:p1': { st: 'nicht_durchgefuehrt', ts: w, grundId: 'krank', notiz: 'GEHEIM' } } } },
      abwesenheiten: [{ id: 'u', maId: 'm0', typ: 'krank', status: 'genehmigt', von: HEUTE, bis: '2026-03-05', entschieden: w, grund: 'GEHEIM' }, { id: 'v', status: 'beantragt' }], antraege: [{ id: 'a', typ: 'tausch', status: 'abgelehnt', bearbeitetVon: 'einsatzleiter', entschiedenAm: w, bearbeitungNotiz: 'GEHEIM' }, { id: 'l', typ: 'vorschuss', status: 'genehmigt' }] })
    expect(text(r, SID, 'festgestellt')).toEqual([`1 von 3 durchgeführt, 1 nicht durchgeführt, der Grund ${IN_DER_APP}. Festgestellt von Eva Übung am 04.03.2026, 11:00 Uhr.`, 'Notiz: Tor war offen'])
    expect(text(r, 'abwesenheit:u', 'entschieden')).toEqual(['Genehmigt am 04.03.2026, 11:00 Uhr.']); expect(text(r, 'abwesenheit:u', 'wirkung')).toEqual(['Noch in 1 Schicht eingeplant: Bau Eins am 04.03.2026.']); expect(r.zeilen['abwesenheit:v']).toBeUndefined()
    expect(text(r, 'antrag:a', 'entschieden')).toEqual(['Abgelehnt von Einsatzleitung am 04.03.2026, 11:00 Uhr.']); expect(r.zeilen['antrag:l']).toBeUndefined()
    expect(JSON.stringify(r)).not.toMatch(/GEHEIM|@|krank/); for (const l of Object.values(r.zeilen)) for (const z of l) expect(ANSCHLUSS_NAME[z.k], z.k).toBeTruthy()
  })
  it('nicht gelesen und nicht freigegeben sind zweierlei, und es kommt kein Ding daraus', () => {
    const r = bau({ stand: { ...alle('nicht'), notation: 'zu' }, checkin: [{ ref: REF + 'm0', vorOrtAm: '2026-03-04T05:02:00Z' }] }); expect(r.zeilen).toEqual({}); expect(r.dinge).toEqual([])
    expect(r.luecken).toHaveLength(Object.keys(QUELLE).length); expect(r.luecken.filter((x) => x.zu)).toEqual([{ haus: 'qm', was: 'Notation', zu: true }])
  })
  it('das Teil: ein Profil ohne den Bildschirm fragt die Tagesberichte gar nicht; eine Ablehnung des Servers heißt „zu“', async () => {
    expect(ansichtenVon('kraftstoff')).not.toContain('notation'); const gefragt = []
    const K = { sb: { rpc: async (n) => { gefragt.push(n); return n === 'ma_status_lesen' ? { data: null, error: { code: '42501', message: 'keine Berechtigung' } } : { data: null, error: { message: 'Failed to fetch' } } } }, profil: 'kraftstoff', heute: HEUTE, montag: MONTAG, IQ: { weeks: [WOCHE], mitarbeiter: LEUTE }, werte: new Map() }
    const { ANSCHLUSS } = await teil.rechne(K), l = new Map(ANSCHLUSS.luecken.map((x) => [x.was, x.zu])); expect(gefragt.sort()).toEqual([...(ansichtenVon('kraftstoff').includes('showroom') ? ['dispo_gruppe_lesen'] : []), 'ma_status_lesen', 'team_alle_lesen'])
    expect(l.get('Meldungen vor Ort')).toBe(true); expect(l.get('Notation')).toBe(true); expect(l.get('Texte der Tagesberichte')).toBe(true); expect(l.get('Dringende Nachrichten')).toBe(false)
  })
})
