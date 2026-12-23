import { describe, it, expect } from 'vitest'
import { korrekturAus } from '../korrektur.js'
import { verlaufForm } from '../teile/verlauf.js'
import { aktionWort, berlinZeit } from '../../../planspiel1215/lesen/fil.js'
import { kwVon } from '../kontext.js'

const WOCHE = '21.12-27.12.26', welt = { wochen: [{ tag: WOCHE, blocks: [{ titles: ['Musterstadt Gbf'] }] }], mitarbeiter: [{ id: 'erika-beispiel', name: 'Erika Beispiel' }], montag: '2026-12-21' }
const E = (domaene, aktion, x = {}) => ({ ts: '2026-12-25T09:00:00.000Z', domaene, aktion, rolle: 'einsatzleiter', akteur: 'Max Muster', ref: null, details: {}, ...x }), eins = (...a) => verlaufForm([E(...a)], welt, { aktionWort, berlinZeit, kwVon }).ereignisse[0]
const zeit = (x = {}) => E('planung', 'schicht_geaendert', { ref: { weekTag: WOCHE, block: 0, tag: 1, baustelle: 'Musterstadt Gbf' }, vorher: '06:00-14:30', nachher: '07:00-15:30', details: { feld: 'uhrzeit' }, ...x })

describe('planspielFassung · direkt · korrektur', () => {
  it('eine Uhrzeit, drei Tage nach der Schicht geändert: beide Werte, wer und wann bleiben, und es heißt nachträglich', () => {
    const z = zeit(); expect(eins(z.domaene, z.aktion, z)).toMatchObject({ tag: '2026-12-22', wer: 'Max Muster', t: '2026-12-25T09:00:00.000Z', objekt: 'schicht:0-1', korrektur: { was: 'Uhrzeit', alt: '06:00–14:30', neu: '07:00–15:30', spaet: 3 } })
  })
  it('vor dem Tag der Schicht geändert: beide Werte, aber nicht nachträglich', () => { const z = zeit({ ts: '2026-12-21T09:00:00.000Z' }); expect(eins(z.domaene, z.aktion, z).korrektur.spaet).toBe(0) })
  it('der Tag zählt in Berlin: 23:30 UTC ist schon der nächste Tag', () => { const z = zeit({ ts: '2026-12-22T23:30:00.000Z' }); expect(eins(z.domaene, z.aktion, z).korrektur.spaet).toBe(1) })
  it('der Stand der Schicht und die Meldung vor Ort in Worten', () => {
    expect(korrekturAus(E('planung', 'schicht_status_geaendert', { vorher: 'geplant', nachher: 'Storniert' }))).toMatchObject({ alt: 'geplant', neu: 'storniert' })
    expect(korrekturAus(E('durchfuehrung', 'korrektur_spaet', { vorher: 'nicht_durchgefuehrt', nachher: 'durchgefuehrt', grund: 'krank' }))).toEqual({ was: 'Vor Ort', alt: 'nicht durchgeführt', neu: 'durchgeführt', spaet: 0 })
    expect(korrekturAus(E('durchfuehrung', 'durchfuehrung_durchgefuehrt', { vorher: 'offen', nachher: 'durchgefuehrt' }))).toBeNull()   // die erste Meldung
  })
  it('was nicht in die Stadt darf, bleibt draußen: Lohn, Anträge, Personendaten, andere Felder, freie Texte, unbekannte Werte', () => {
    for (const z of [E('lohn', 'ist_korrektur_nach_abschluss', { vorher: '8', nachher: '9' }), E('zeitbefund', 'ist_gesetzt', { vorher: '06:00', nachher: '07:00' }), E('stammdaten', 'mitarbeiter_geaendert', { vorher: 'A', nachher: 'B' }), E('antraege', 'x', { vorher: 'a', nachher: 'b' }),
      zeit({ details: { feld: 'ansprechpartner' } }), zeit({ vorher: 'Herr Beispiel' }), E('planung', 'schicht_status_geaendert', { vorher: 'geplant', nachher: 'xyz' })]) { expect(korrekturAus(z)).toBeNull(); expect(verlaufForm([z], welt, { aktionWort, berlinZeit, kwVon }).ereignisse[0]).not.toHaveProperty('korrektur') }
  })
  it('fehlt ein Wert oder ist er gleich, gibt es keine Korrektur: nie ein erfundenes „vorher“', () => { expect(korrekturAus(zeit({ vorher: null }))).toBeNull(); expect(korrekturAus(zeit({ nachher: '06:00–14:30' }))).toBeNull() })
})
