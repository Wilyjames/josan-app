// JUMEAU-2 (ZEITFILM-1225) : ce que l'app a convenu ou constaté, pour les pistes du film. Tout est inventé.
import { describe, it, expect } from 'vitest'
import { filmFakten, filmVorgaenge } from '../kern/film.js'
import { berlinMinuten, plusTage } from '../../../v2/kern/zeit.js'
const O = { person: (id, n) => ['a', 'b', 'c'].indexOf(id ?? n), ort: (n) => ['Nord', 'Süd'].indexOf(n), fahrzeug: (id) => (id === 'F1' ? 205 : -1), minuten: berlinMinuten, plusTage, tage: ['2026-12-20', '2027-01-03'], einsaetze: (w) => w, gehoert: (z, e) => !z.maId || z.maId === e.maId }
const fg = (x) => ({ datum: '2026-12-31', baustelle: 'Nord', status: 'Bestätigt', uhrzeit: '22:00', abfahrtZeit: '20:30', fahrer: { maId: 'a' }, mitfahrer: [{ maId: 'b' }, { maId: 'zz' }], fahrzeugId: 'F1', ...x })
describe('Z_kern.film', () => {
  it('une Fahrgemeinschaft confirmée donne son départ, son équipage et son véhicule ; la même inscrite à la main ne compte pas deux fois', () => {
    const r = filmFakten({ fgs: [fg(), fg({ status: 'Vorschlag', fahrer: { maId: 'c' } }), fg({ datum: '2026-11-01' })], hand: [{ datum: '2026-12-31', zielOrt: 'Nord', fahrerId: 'a', abfahrtZeit: '20:00' }, { datum: '2026-12-30', baustelle: 'Süd', fahrerId: 'c', mitfahrer: [] }], ist: {}, weeks: [] }, O)
    expect(r.fahrten).toEqual([{ tag: '2026-12-30', b: 1, fahrer: 2, mit: [], ab: null, beginn: null, fzi: -1 }, { tag: '2026-12-31', b: 0, fahrer: 0, mit: [1], ab: berlinMinuten('2026-12-31', '20:30'), beginn: berlinMinuten('2026-12-31', '22:00'), fzi: 205 }]); expect(r.nichtGelesen).toEqual([])
    expect(filmFakten({ fgs: [fg({ abfahrtTageVorher: 1 })], hand: [], ist: {}, weeks: [] }, O).fahrten[0].ab).toBe(berlinMinuten('2026-12-30', '20:30'))
  })
  it('seule une heure validée est « gemessen » ; la nuit finit le lendemain ; non lu se dit', () => {
    const w = [[{ e: { id: '1', maId: 'a', baustelle: 'Nord' }, datum: '2026-12-31' }, { e: { id: '2', maId: 'b', baustelle: 'Nord' }, datum: '2026-12-31' }, { e: { id: '3', maId: 'c', baustelle: 'Süd', von: '00:00' }, datum: '2026-12-31' }, { e: { id: '4', maId: 'c', baustelle: 'Süd' }, datum: '2026-12-30' }]]
    expect(filmFakten({ fgs: [], hand: [], weeks: w, ist: { 1: { von: '22:10', bis: '06:20', st: 'ok' }, 2: { von: '22:00', bis: '06:00', st: 'offen' }, 3: { von: '23:50', bis: '06:00', st: 'ok' }, 4: { von: '08:00', bis: '09:00', st: 'ok', maId: 'a' } } }, O).ist).toEqual([{ p: 2, b: 1, von: berlinMinuten('2026-12-30', '23:50'), bis: berlinMinuten('2026-12-31', '06:00') }, { p: 0, b: 0, von: berlinMinuten('2026-12-31', '22:10'), bis: berlinMinuten('2027-01-01', '06:20') }])
    expect(filmFakten({ fgs: null, hand: null, ist: null, weeks: w }, O)).toEqual({ fahrten: [], ist: [], nichtGelesen: ['Fahrgemeinschaften', 'Fahrten', 'Ist-Zeiten'] })
  })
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
    const r = filmVorgaenge(q, V); expect(JSON.stringify(r)).not.toMatch(/GEHEIM|Betrag X/); expect(r.vorgaenge.find((v) => v.id === 'aufgabe:l').name).toBe('Lohn, bleibt außen')
    expect(zeig(r)).toEqual({ 'nachricht:1': [['12-29T10:00', 'unterwegs', 'prof.einsatzleiter>ma.0'], ['12-29T10:01', 'gelesen', 'ma.0']], 'nachricht:2': [['12-29T11:00', 'unterwegs', 'ma.1>prof.einsatzleiter'], ['12-29T11:01', 'ungelesen', 'prof.einsatzleiter']],
      'aufgabe:t': [['12-28T08:00', 'offen', 'prof.lnb'], ['12-28T09:00', 'laeuft', 'prof.lnb'], ['12-28T10:00', 'erledigt', 'prof.lnb']], 'aufgabe:l': [['12-28T08:00', 'offen', 'prof.lohn']],
      'auftrag:o': [['12-28T08:00', 'laeuft', 'prof.einsatzleiter'], ['12-28T10:00', 'erledigt', 'prof.einsatzleiter']], 'auftrag:p': [['12-28T08:00', 'wartet', 'prof.einsatzleiter']] })
    expect(filmVorgaenge({ msgs: null, todos: null, auftraege: null }, { ...V, schichten: null })).toEqual({ vorgaenge: [], nichtGelesen: ['Leistungsnachweise', 'Nachrichten', 'Aufgaben', 'Aufträge des Zwillings'] })
  })
})
