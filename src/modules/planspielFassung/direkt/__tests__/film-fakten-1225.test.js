// JUMEAU-2 (ZEITFILM-1225) : ce que l'app a convenu ou constaté, pour les pistes du film. Tout est inventé.
import { describe, it, expect } from 'vitest'
import { filmAntraege, filmFakten, filmGesten, filmMeldungen, filmVorgaenge } from '../kern/film.js'
import { NACH } from '../teile/verlauf.js'
import { berlinMinuten, plusTage } from '../../../v2/kern/zeit.js'
const O = { person: (id, n) => ['a', 'b', 'c'].indexOf(id ?? n), ort: (n) => ['Nord', 'Süd'].indexOf(n), fahrzeug: (id) => (id === 'F1' ? 205 : -1), minuten: berlinMinuten, minutenVon: (t) => (t ? Date.parse(t) / 60000 : null), plusTage, tage: ['2026-12-20', '2027-01-03'], einsaetze: (w) => w, gehoert: (z, e) => !z.maId || z.maId === e.maId }
const fg = (x) => ({ id: 'fg1', ts: '2026-12-29T10:00:00Z', datum: '2026-12-31', baustelle: 'Nord', status: 'Bestätigt', uhrzeit: '22:00', abfahrtZeit: '20:30', fahrer: { maId: 'a' }, mitfahrer: [{ maId: 'b' }, { maId: 'zz' }], fahrzeugId: 'F1', ...x })
describe('Z_kern.film', () => {
  it('une Fahrgemeinschaft confirmée donne son départ, son équipage et son véhicule ; la même inscrite à la main ne compte pas deux fois', () => {
    const r = filmFakten({ fgs: [fg(), fg({ status: 'Vorschlag', fahrer: { maId: 'c' } }), fg({ datum: '2026-11-01' })], hand: [{ id: 'h0', datum: '2026-12-31', zielOrt: 'Nord', fahrerId: 'a', abfahrtZeit: '20:00' }, { id: 'h1', durchgefuehrt: true, datum: '2026-12-30', baustelle: 'Süd', fahrerId: 'c', mitfahrer: [] }], ist: {}, weeks: [] }, O)
    expect(r.fahrten).toEqual([{ tag: '2026-12-30', b: 1, fahrer: 2, mit: [], ab: null, beginn: null, fzi: -1, durch: 1, quelle: { art: 'Fahrt', id: 'h1', zeit: null } }, { tag: '2026-12-31', b: 0, fahrer: 0, mit: [1], ab: berlinMinuten('2026-12-31', '20:30'), beginn: berlinMinuten('2026-12-31', '22:00'), fzi: 205, quelle: { art: 'Fahrgemeinschaft', id: 'fg1', zeit: Date.parse('2026-12-29T10:00:00Z') / 60000 } }]); expect(r.nichtGelesen).toEqual([])
    expect(filmFakten({ fgs: [fg({ abfahrtTageVorher: 1 })], hand: [], ist: {}, weeks: [] }, O).fahrten[0].ab).toBe(berlinMinuten('2026-12-30', '20:30'))
  })
  it('seule une heure validée est « gemessen » ; la nuit finit le lendemain ; non lu se dit', () => {
    const w = [[{ e: { id: '1', maId: 'a', baustelle: 'Nord' }, datum: '2026-12-31' }, { e: { id: '2', maId: 'b', baustelle: 'Nord' }, datum: '2026-12-31' }, { e: { id: '3', maId: 'c', baustelle: 'Süd', von: '00:00' }, datum: '2026-12-31' }, { e: { id: '4', maId: 'c', baustelle: 'Süd' }, datum: '2026-12-30' }]]
    expect(filmFakten({ fgs: [], hand: [], weeks: w, ist: { 1: { von: '22:10', bis: '06:20', st: 'ok', ts: '2027-01-02T10:00:00Z' }, 2: { von: '22:00', bis: '06:00', st: 'offen' }, 3: { von: '23:50', bis: '06:00', st: 'ok' }, 4: { von: '08:00', bis: '09:00', st: 'ok', maId: 'a' } } }, O).ist).toEqual([{ p: 2, b: 1, von: berlinMinuten('2026-12-30', '23:50'), bis: berlinMinuten('2026-12-31', '06:00'), quelle: { art: 'Ist-Zeit', id: '3', zeit: null } }, { p: 0, b: 0, von: berlinMinuten('2026-12-31', '22:10'), bis: berlinMinuten('2027-01-01', '06:20'), quelle: { art: 'Ist-Zeit', id: '1', zeit: Date.parse('2027-01-02T10:00:00Z') / 60000 } }])
    expect(filmFakten({ fgs: null, hand: null, ist: null, weeks: w }, O)).toEqual({ fahrten: [], ist: [], nichtGelesen: ['Fahrgemeinschaften', 'Fahrten', 'Ist-Zeiten'] })
  })
})

describe('Z_kern.film.meldungen (rien d’inventé, Chef 25.12.)', () => {
  const m = (t) => Date.parse(t) / 60000, W = 'w 1', o = { minutenVon: O.minutenVon, platz: (w, b, d, id, n) => (w === W && b === 0 && O.person(id, n) >= 0 ? { p: O.person(id, n), b: 0 } : null) }
  it('le téléphone garde ses trois heures ; « Ich bin vor Ort » et l’Anwesenheit complètent, une personne n’a qu’une ligne', () => {
    const r = filmMeldungen({ status: [{ ref: `${W}:0:2:a`, mitarbeiterId: 'a', unterwegsAm: '2026-12-29T05:02:00Z', vorOrtAm: '2026-12-29T05:58:00Z', feierabendAm: null }, { ref: `${W}:0:2:zz`, vorOrtAm: '2026-12-29T05:58:00Z' }], checkins: [{ id: 'c1', zuweisungRef: `${W}:0:2:a`, am: '2026-12-29T05:59:00Z' }, { zuweisungRef: `${W}:0:3:b`, am: '2026-12-30T06:00:00Z' }],
      anwesen: { [`${W}_0_2_0`]: { st: 'feierabend', ts: '2026-12-29T14:05:00Z', maId: 'a' }, [`${W}_0_2_1`]: { st: 'anwesend', ts: '2026-12-29T09:00:00Z', name: 'c' }, [`${W}_0_2_2`]: { st: 'fehlt', ts: '2026-12-29T09:00:00Z', name: 'b' } } }, o)
    expect(r).toEqual([{ p: 0, b: 0, id: `${W}|0|2`, ab: m('2026-12-29T05:02:00Z'), da: m('2026-12-29T05:58:00Z'), ende: m('2026-12-29T14:05:00Z'), anwesend: 1, quelle: { art: 'Vor-Ort-Meldung', id: `${W}:0:2:a`, zeit: m('2026-12-29T05:58:00Z') } },
      { p: 2, b: 0, id: `${W}|0|2`, ab: null, da: null, ende: null, anwesend: 1, quelle: { art: 'Anwesenheit', id: `${W}_0_2_1`, zeit: m('2026-12-29T09:00:00Z') } },
      { p: 1, b: 0, id: `${W}|0|3`, ab: null, da: m('2026-12-30T06:00:00Z'), ende: null, anwesend: 1, quelle: { art: 'Check-in', id: `${W}:0:3:b`, zeit: m('2026-12-30T06:00:00Z') } }])
  })
  it('pas lisible n’est pas « personne n’a signalé »', () => { expect(filmMeldungen({ status: [], checkins: null, anwesen: {} }, o)).toBe(null); expect(filmMeldungen({ status: null, checkins: [], anwesen: {} }, o)).toEqual([]) })
})

const M = (t, u) => berlinMinuten(t, u), V = { person: O.person, von: M('2026-12-20', '00:00'), bis: M('2027-01-04', '00:00'), jetzt: M('2026-12-30', '12:00'), minutenVon: (t) => (t ? Date.parse(t) / 60000 : null), haus: (a) => ({ plan: 'einsatzleiter' })[a] || '', hausDer: (r) => r || '', nameVon: () => 'Erinnerung senden', schichten: [] }
const LEER = { msgs: [], todos: [], auftraege: [] }, zeig = (r) => Object.fromEntries(r.vorgaenge.map((v) => [v.id, v.schritte.map((s) => [new Date(s.ab * 60000).toISOString().slice(5, 16), s.zustand, s.ort || `${s.weg.von}>${s.weg.nach}`])]))
describe('Z_kern.film.vorgaenge', () => {
  it('Leistungsnachweis : de la fin de la Schicht au contrôle ; une heure absente se dit ; une Schicht pas finie n’a rien', () => {
    const bis = M('2026-12-29', '15:00'), z = (key, st, ts, pr, x) => ({ key, b: 0, n: 'Nord', bis, st, ts, pr, ...x }), r = zeig(filmVorgaenge(LEER, { ...V, schichten: [z('a', 'fehlt'), z('b', 'eingereicht', '2026-12-29T16:00:00Z'), z('c', 'angenommen', '2026-12-29T16:00:00Z', '2026-12-30T08:00:00Z'), z('d', 'angenommen'), z('e', 'abgelehnt', '2026-12-29T16:00:00Z', '2026-12-30T08:00:00Z'), z('f', 'fehlt', null, null, { bis: M('2026-12-31', '15:00') }), z('g', 'angenommen', '2026-12-29T16:00:00Z')] }))
    expect(r).toEqual({ 'ln:a': [['12-29T14:00', 'fehlt', 'bs.0']], 'ln:b': [['12-29T14:00', 'fehlt', 'bs.0'], ['12-29T16:00', 'unterwegs', 'bs.0>prof.lnb'], ['12-29T16:01', 'eingereicht', 'prof.lnb']],
      'ln:c': [['12-29T14:00', 'fehlt', 'bs.0'], ['12-29T16:00', 'unterwegs', 'bs.0>prof.lnb'], ['12-29T16:01', 'eingereicht', 'prof.lnb'], ['12-30T08:00', 'angenommen', 'prof.lnb']], 'ln:d': [['12-29T14:00', 'unbekannt', 'prof.lnb']],
      'ln:e': [['12-29T14:00', 'fehlt', 'bs.0'], ['12-29T16:00', 'unterwegs', 'bs.0>prof.lnb'], ['12-29T16:01', 'eingereicht', 'prof.lnb'], ['12-30T08:00', 'abgelehnt', 'prof.lnb']], 'ln:g': [['12-29T14:00', 'fehlt', 'bs.0'], ['12-29T16:00', 'unterwegs', 'bs.0>prof.lnb'], ['12-29T16:01', 'eingereicht', 'prof.lnb'], ['12-29T16:01', 'unbekannt', 'prof.lnb']] })
  })
  it('message : jamais son texte ; tâche : chaque passage ; ordre : son annonce et sa fin ; le Lohn reste dehors', () => {
    const q = { msgs: [{ id: 1, maId: 'a', from: 'dispo', ts: '2026-12-29T10:00:00Z', text: 'GEHEIM', rm: true }, { id: 2, maId: 'b', from: 'ma', ts: '2026-12-29T11:00:00Z', text: 'GEHEIM', rd: false }, { id: 3, maId: 'zz', from: 'ma', ts: '2026-12-29T11:00:00Z' }],
      todos: [{ id: 't', titel: 'Plan prüfen', besitzerRolle: 'lnb', status: 'erledigt', createdAt: '2026-12-28T08:00:00Z', statusVerlauf: [{ von: 'offen', nach: 'in_arbeit', ts: '2026-12-28T09:00:00Z' }, { von: 'in_arbeit', nach: 'erledigt', ts: '2026-12-28T10:00:00Z' }] }, { id: 'l', titel: 'Betrag X', besitzerRolle: 'lohn', status: 'offen', createdAt: '2026-12-28T08:00:00Z' }],
      auftraege: [{ id: 'o', ablauf: 'plan', status: 'ausgefuehrt', stufe: 4, erstellt_am: '2026-12-28T08:00:00Z', ausgefuehrt_am: '2026-12-28T10:00:00Z' }, { id: 'p', ablauf: 'plan', status: 'wartet_ja', stufe: 2, erstellt_am: '2026-12-28T08:00:00Z' }, { id: 'x', ablauf: 'plan', status: 'ausgefuehrt', erstellt_am: '2026-12-28T08:00:00Z' }] }
    const r = filmVorgaenge(q, V); expect(r.vorgaenge.every((v) => v.quelle.art && v.quelle.id)).toBe(true); expect(JSON.stringify(r)).not.toMatch(/GEHEIM|Betrag X/); expect(r.vorgaenge.find((v) => v.id === 'aufgabe:l').name).toBe('Lohn, bleibt außen')
    expect(zeig(r)).toEqual({ 'nachricht:1': [['12-29T10:00', 'unterwegs', 'prof.einsatzleiter>ma.0'], ['12-29T10:01', 'gelesen', 'ma.0']], 'nachricht:2': [['12-29T11:00', 'unterwegs', 'ma.1>prof.einsatzleiter'], ['12-29T11:01', 'ungelesen', 'prof.einsatzleiter']],
      'aufgabe:t': [['12-28T08:00', 'offen', 'prof.lnb'], ['12-28T09:00', 'laeuft', 'prof.lnb'], ['12-28T10:00', 'erledigt', 'prof.lnb']], 'aufgabe:l': [['12-28T08:00', 'offen', 'prof.lohn']],
      'auftrag:o': [['12-28T08:00', 'laeuft', 'prof.einsatzleiter'], ['12-28T10:00', 'erledigt', 'prof.einsatzleiter']], 'auftrag:p': [['12-28T08:00', 'wartet', 'prof.einsatzleiter']] })
    expect(filmVorgaenge({ msgs: null, todos: null, auftraege: null }, { ...V, schichten: null })).toEqual({ vorgaenge: [], nichtGelesen: ['Leistungsnachweise', 'Nachrichten', 'Aufgaben', 'Aufträge des Zwillings'] })
  })
})
describe('Z_kern.film.gesten : ce que le journal ne garde pas', () => {
  it('PSA, Dispo-Gruppe, message à tous : l’heure de la table, jamais le texte ; pas lisible se dit', () => {
    const o = { ...V }, r = filmGesten({ psa: [{ id: 'p1', mitarbeiter_id: 'a', artikel_name: 'Helm', menge: 1, ausgegeben_am: '2026-12-28T11:00:00Z', created_at: '2026-12-28T09:12:00Z', unterschrieben_am: '2026-12-29T07:00:00Z' }, { id: 'p2', mitarbeiter_id: 'zz', artikel_name: 'Helm', menge: 1, created_at: '2026-12-28T09:12:00Z' }],
      gruppe: { mitglieder: [{ id: 'u1', drole: 'einsatzleiter' }], nachrichten: [{ id: 'g1', von: 'u1', ts: '2026-12-28T10:00:00Z', inhalt: { text: 'GEHEIM' } }] }, team: { nachrichten: [{ id: 't1', ts: '2026-12-28T12:00:00Z', seite: 'baustelle', wer: 'Xaver', text: 'GEHEIM', dringend: true }] } }, o)
    expect(r.gesten.map((g) => [g.art, g.von, g.nach, new Date(g.zeit * 60000).toISOString().slice(5, 16), g.quelle.id])).toEqual([['psa_ausgabe', 'material', 'ma.0', '12-28T09:12', 'p1'], ['gruppe_geschrieben', 'prof.einsatzleiter', 'kommunikation', '12-28T10:00', 'g1'], ['team_geschrieben', 'mitarbeiter', 'kommunikation', '12-28T12:00', 't1'], ['psa_ausgabe_unterschrieben', 'ma.0', 'material', '12-29T07:00', 'p1']])
    expect(JSON.stringify(r)).not.toMatch(/GEHEIM|Xaver/); expect(filmGesten({ psa: null, gruppe: null, team: null }, o)).toEqual({ gesten: [], nichtGelesen: ['Schutzkleidung', 'Gruppe der Disposition', 'Nachrichten an alle'] })
  })
})
describe('Anträge → Film', () => {
  const o = { ...O, von: Date.parse('2026-12-20') / 60000, bis: Date.parse('2027-01-03') / 60000, jetzt: Date.parse('2026-12-29T12:00:00Z') / 60000 }
  it('Krankmeldung et Urlaub à leur heure gardée ; le motif, le Lohn, ce qui est effacé et ce qui est sans heure restent dehors', () => {
    const l = [{ id: 'k1', typ: 'krank', maId: 'a', erstellt: '2026-12-28T05:10:00Z', status: 'genehmigt', entschieden: '2026-12-28T07:00:00Z', grund: 'GEHEIM' }, { id: 'u1', typ: 'urlaub', name: 'b', erstellt: '2026-12-28T08:00:00Z', status: 'eingereicht' },
      { id: 'v', typ: 'vorschuss', maId: 'a', erstellt: '2026-12-28T08:00:00Z' }, { id: 'weg', typ: 'krank', maId: 'a', erstellt: '2026-12-28T08:00:00Z', deletedAt: 'x' }, { id: 'ohne', typ: 'krank', maId: 'a', status: 'genehmigt', entschieden: true }, { id: 'morgen', typ: 'krank', maId: 'a', erstellt: '2026-12-30T08:00:00Z' }]
    const r = filmAntraege(l, o); expect(r.gesten.map((g) => [g.art, g.von, g.nach, g.text, g.quelle.id])).toEqual([['krankmeldung_eingereicht', 'ma.0', 'antraege', 'Krankmeldung eingereicht', 'k1'], ['krankmeldung_genehmigt', 'antraege', 'ma.0', 'Krankmeldung bestätigt', 'k1'], ['antrag_eingereicht', 'ma.1', 'antraege', 'Urlaubsantrag eingereicht', 'u1']])
    expect(JSON.stringify(r)).not.toMatch(/GEHEIM/); expect(filmAntraege(null, o)).toEqual({ gesten: [], nichtGelesen: ['Anträge'] })
  })
})
describe('Verlauf → Film', () => {
  it('Ausgabe, Schaden, Fahrt, Vertrag und Verwaltung gehen in ihr eigenes Haus, nicht in den Turm des Zwillings', () => { expect(['material', 'fuhrpark', 'fahrgemeinschaft', 'projekte', 'verwaltung'].map((d) => NACH[d])).toEqual(['material', 'fuhrpark', 'fahrgemeinschaft', 'projektmanager', 'verwaltung']) })
})
