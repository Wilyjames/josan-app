import { describe, it, expect } from 'vitest'
import { verlaufForm } from '../teile/verlauf.js'
import { zusammen, funktionWort, gehtUm } from '../klareSaetze.js'
import { aktionWort, berlinZeit } from '../../../planspiel1215/lesen/fil.js'
import { kwVon } from '../kontext.js'
/* Ordre du Chef, 23.12., 18:42. Monde inventé. */
const W = '21.12-27.12.26', MA = [['ada', 'Ada Alt'], ['bela', 'Bela Neu'], ['cem', 'Cem Alt'], ['dora', 'Dora Neu'], ['emil', 'Emil Dritter']].map(([id, name]) => ({ id, name })), ID = Object.fromEntries(MA.map((m) => [m.name, m.id]))
const welt = { wochen: [{ tag: W, blocks: [{ titles: ['Musterstadt Gbf'] }, { titles: ['Testdorf'] }] }], mitarbeiter: MA, montag: '2026-12-21', heute: '2026-12-22' }, mod = { aktionWort, berlinZeit, kwVon }
const Z = (sek, domaene, aktion, x) => ({ ts: new Date(Date.UTC(2026, 11, 22, 16, 54) + sek * 1000).toISOString(), domaene, aktion, rolle: 'einsatzleiter', akteur: 'Max Muster', ref: W, vorher: null, nachher: null, details: {}, ...x })
const ort = (tag, funktion, block = 0) => ({ woche: W, block, tag, baustelle: block ? 'Testdorf' : 'Musterstadt Gbf', funktion })
const weg = (s, n, tag, fn, b) => Z(s, 'plan', 'schicht_entfernt', { vorher: n, details: { ...ort(tag, fn, b), maId: ID[n] } }), da = (s, n, tag, fn, b) => Z(s, 'plan', 'schicht_zugewiesen', { nachher: n, details: { ...ort(tag, fn, b), maId: ID[n] } })
const folge = (s, n, tag, b = 0) => Z(s, 'planung', 'aus_schicht_entfernt', { ref: { weekTag: W, block: b, tag, baustelle: b ? 'Testdorf' : 'Musterstadt Gbf' }, nachher: n, details: { wirkung: { bestaetigungenZurueck: 1, betroffene: [n] }, maId: ID[n] } })
const lauf = (l, x = {}) => verlaufForm(l, { ...welt, ...x }, mod).ereignisse, texte = (l, x) => lauf(l, x).map((e) => e.text)
/** Genau der Fall von 17:54: zwei Personen ersetzt, jeder Weggang doppelt geschrieben. */
const CHEF = [folge(0, 'Ada Alt', 2), weg(0, 'Ada Alt', 2, '100 SI'), da(1, 'Bela Neu', 2, '100 SI'), weg(20, 'Cem Alt', 2, '150 SA'), folge(20, 'Cem Alt', 2), da(22, 'Dora Neu', 2, '150 SA')]
describe('Klare Sätze im Verlauf', () => {
  it('der Fall des Chefs: zwei Ersetzungen, kein Weggang, keine Zahl von Einträgen', () => {
    expect(texte(CHEF)).toEqual(['Bela Neu für Ada Alt: Musterstadt Gbf, Mi 23.12. (Sicherungsposten)', 'Dora Neu für Cem Alt: Musterstadt Gbf, Mi 23.12. (Sicherungsaufsicht)'])
    const [a] = lauf(CHEF, { zusage: () => false }); expect(a).toMatchObject({ art: 'plan.schicht_getauscht', was: 'tausch', person: 'Bela Neu', personId: 'bela', alt: 'Ada Alt', altId: 'ada', tag: '2026-12-23', objekt: 'schicht:0-2', wer: 'Max Muster', folge: 'Die Zusage von Ada Alt gilt nicht mehr, Bela Neu hat noch nicht zugesagt.' })
    expect(a.roh).toBeUndefined()
    const f = zusammen(lauf(CHEF, { zusage: () => null }), { jahr: '2026' }); expect(f).toHaveLength(1)
    expect(f[0]).toMatchObject({ text: '2 Personen getauscht: Musterstadt Gbf, Mi 23.12.', mehr: ['Bela Neu für Ada Alt (Sicherungsposten)', 'Dora Neu für Cem Alt (Sicherungsaufsicht)'], folge: 'Die Zusage von Ada Alt gilt nicht mehr. Die Zusage von Cem Alt gilt nicht mehr.' })
    expect(JSON.stringify([lauf(CHEF), f])).not.toMatch(/Einträge|100 SI|150 SA|aus dem Plan/)
  })
  it('die Wechsel gemischt geschrieben: Paare nach Funktion', () => { expect(texte([weg(0, 'Ada Alt', 2, '100 SI'), weg(1, 'Cem Alt', 2, '150 SA'), da(2, 'Dora Neu', 2, '150 SA'), da(3, 'Bela Neu', 2, '100 SI')])).toEqual(['Bela Neu für Ada Alt: Musterstadt Gbf, Mi 23.12. (Sicherungsposten)', 'Dora Neu für Cem Alt: Musterstadt Gbf, Mi 23.12. (Sicherungsaufsicht)']) })
  it('ein Weggang allein sagt, was aus dem Platz geworden ist', () => {
    expect(texte([weg(0, 'Ada Alt', 2, '100 SI'), folge(0, 'Ada Alt', 2)])).toEqual(['Ada Alt aus der Schicht genommen: Musterstadt Gbf, Mi 23.12. (Sicherungsposten). Der Platz ist offen.'])
    expect(texte([weg(0, 'Ada Alt', 2, '100 SI'), da(3600, 'Bela Neu', 2, '100 SI')])).toEqual(['Ada Alt aus der Schicht genommen: Musterstadt Gbf, Mi 23.12. (Sicherungsposten). Der Platz ist neu besetzt mit Bela Neu.', 'Bela Neu eingeteilt: Musterstadt Gbf, Mi 23.12. (Sicherungsposten)'])
    expect(texte([weg(0, 'Ada Alt', 0, '100 SI')])[0]).toMatch(/Der Platz blieb offen\.$/)
    expect(texte([weg(0, 'Ada Alt', 2, '100 SI'), Z(9000, 'planung', 'plan_woche_ersetzt', { details: { woche: W } })])[0]).not.toMatch(/offen/)
  })
  it('nur die zweite Schreibweise der App (ohne Funktion) trägt den Weggang allein', () => { expect(texte([folge(0, 'Ada Alt', 2), da(5, 'Bela Neu', 2, '100 SI')])).toEqual(['Bela Neu für Ada Alt: Musterstadt Gbf, Mi 23.12. (Sicherungsposten)']) })
  it('mehrere Tage derselben Person in einer Minute: eine Zeile, und jede Schicht findet sie', () => {
    const e = lauf([weg(0, 'Ada Alt', 2, '100 SI'), weg(5, 'Ada Alt', 5, '100 SI'), weg(9, 'Ada Alt', 6, '100 SI')])
    expect(e.map((x) => x.text)).toEqual(['Ada Alt aus 3 Schichten genommen: Musterstadt Gbf, Mi 23.12., Sa 26.12. und So 27.12. (Sicherungsposten). Die Plätze sind offen.'])
    expect(['schicht:0-2', 'schicht:0-5', 'schicht:0-6', 'schicht:0-1'].map((o) => gehtUm(e[0], o))).toEqual([true, true, true, false])
  })
  it('A geht, B kommt, B geht, C kommt: C für A ; länger als eine Minute auseinander sind es zwei Ereignisse', () => {
    expect(texte([weg(0, 'Ada Alt', 2, '100 SI'), da(1, 'Bela Neu', 2, '100 SI'), weg(10, 'Bela Neu', 2, '100 SI'), da(11, 'Emil Dritter', 2, '100 SI')])).toEqual(['Emil Dritter für Ada Alt: Musterstadt Gbf, Mi 23.12. (Sicherungsposten)'])
    expect(texte([weg(0, 'Ada Alt', 2, '100 SI'), da(1, 'Bela Neu', 2, '100 SI'), weg(100, 'Bela Neu', 2, '100 SI'), da(101, 'Emil Dritter', 2, '100 SI')])).toHaveLength(2)
  })
  it('gleiche Minute, andere Baustelle oder anderer Tag: kein Ersatz', () => { expect(lauf([weg(0, 'Ada Alt', 2, '100 SI'), da(1, 'Bela Neu', 3, '100 SI'), da(2, 'Dora Neu', 2, '100 SI', 1)]).map((e) => e.was)).toEqual(['raus', 'rein', 'rein']) })
  it('der Empfänger-Eintrag wiederholt den Wechsel nicht, allein erzählt er ihn ; das Planspiel schreibt nur eine Zeile', () => {
    const emp = (s) => Z(s, 'plan', 'schicht_empfaenger_geaendert', { vorher: 'Ada Alt', nachher: 'Bela Neu', details: { ...ort(2), funktion: undefined, neu: ['bela'], entfallen: ['ada'] } })
    expect(texte([weg(0, 'Ada Alt', 2, '100 SI'), emp(0), da(1, 'Bela Neu', 2, '100 SI')])).toEqual(['Bela Neu für Ada Alt: Musterstadt Gbf, Mi 23.12. (Sicherungsposten)']); expect(texte([emp(0)])).toEqual(['Bela Neu für Ada Alt: Musterstadt Gbf, Mi 23.12.'])
    expect(texte([Z(0, 'plan', 'schicht_zugewiesen', { vorher: 'Ada Alt', nachher: 'Bela Neu', details: { ...ort(2, '200 HELFER'), maId: 'bela', ueber: 'planspiel' } })])).toEqual(['Bela Neu für Ada Alt: Musterstadt Gbf, Mi 23.12. (Helfer)'])
    expect(texte([Z(0, 'plan', 'schicht_zugewiesen', { vorher: 'Ada Alt', nachher: 'Bela Neu', details: { ...ort(2, '200 HELFER'), maId: 'bela' } })])).toEqual(['Bela Neu eingeteilt: Musterstadt Gbf, Mi 23.12. (Helfer)'])
  })
  it('was in der Zeile fehlt, kommt aus dem Plan, sonst wird es gesagt', () => {
    expect(texte([Z(0, 'plan', 'schicht_zugewiesen', { nachher: 'Bela Neu', details: { woche: W, block: 1, tag: 3, baustelle: '—', maId: 'bela' } })])).toEqual(['Bela Neu eingeteilt: Testdorf, Do 24.12.'])
    expect(texte([Z(0, 'plan', 'schicht_entfernt', { ref: null, vorher: null })])).toEqual(['Eine Person aus der Schicht genommen: Baustelle steht nicht im Verlauf, der Tag steht nicht im Verlauf'])
  })
  it('Funktionen in Worten', () => { expect(['100 SI', '150 SA', '425 WS HFE', 'BAE', '777 Hausfunktion', 'Sicherungsposten', '', null].map(funktionWort)).toEqual(['Sicherungsposten', 'Sicherungsaufsicht', 'Weichenschließer / HFE', 'Bahnerder', 'Hausfunktion', 'Sicherungsposten', '', '']) })
})
