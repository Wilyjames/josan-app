import { describe, it, expect, vi, beforeEach } from 'vitest'
const T = vi.hoisted(() => ({ liste: [], ab: false, aus: false, arg: null }))
vi.mock('../../../../lib/verlaufTabelle.js', () => ({ tabelleLesen: async (a) => { T.arg = a; return { eintraege: [...T.liste].reverse(), abgeschnitten: T.ab } } }))
vi.mock('../../../../lib/verlaufGanzAus.js', () => ({ verlaufGanzAus: () => T.aus }))
import { teil as roh } from '../teile/verlaufRoh.js'
import { teil as form, verlaufForm, montagAusTag } from '../teile/verlauf.js'
import { aktionWort, berlinZeit } from '../../../planspiel1215/lesen/fil.js'
import { kontextNeu, kwVon } from '../kontext.js'
/** Beide Teile hintereinander, wie im Durchgang. */
const teil = { rechne: async (K) => { K.werte.set('VERLAUFROH', (await roh.rechne(K)).VERLAUFROH); return form.rechne(K) } }
const WOCHE = '21.12-27.12.26', welt = { wochen: [{ tag: WOCHE, blocks: [{ titles: ['', 'Musterstadt Gbf'] }, { titles: { name: 'Testdorf' } }] }], mitarbeiter: [{ id: 'erika-beispiel', name: 'Erika Beispiel' }], montag: '2026-12-21' }, mod = { aktionWort, berlinZeit, kwVon }
const E = (domaene, aktion, x = {}) => ({ ts: '2026-12-22T09:00:00.000Z', domaene, aktion, rolle: 'einsatzleiter', akteur: 'Max Muster', ref: null, details: {}, ...x }), eins = (...a) => verlaufForm([E(...a)], welt, mod).ereignisse[0]
beforeEach(() => { Object.assign(T, { liste: [], ab: false, aus: false }) })
describe('planspielFassung · direkt · verlauf', () => {
  it('dieselbe Tankfahrt in derselben Minute : eine Zeile ; ist der Rest noch offen, bleibt das Teil', () => {
    const teilZ = E('kraftstoff', 'tankbeleg_teil_geprueft', { ref: 'b-1', ts: '2026-12-22T09:00:01.000Z' }), ganz = E('kraftstoff', 'tankbeleg_geprueft', { ref: 'b-1' }), arten = (l) => verlaufForm(l, welt, mod).ereignisse.map((e) => e.art)
    // la ville sait que cette ligne vit dans l'autre : le direct ne la joue pas une deuxième fois (JUMEAU-1)
    expect(verlaufForm([{ ...ganz, id: 'z1' }, { ...teilZ, id: 'z2' }], welt, mod).mit).toEqual([['z2', '2026-12-22T09:00:01.000Z']]); expect(verlaufForm([ganz], welt, mod).mit).toBe(undefined)
    expect(arten([ganz, teilZ])).toEqual(['kraftstoff.tankbeleg_geprueft']); expect(arten([teilZ])).toEqual(['kraftstoff.tankbeleg_teil_geprueft'])
    expect(arten([{ ...ganz, ref: 'b-2' }, teilZ])).toHaveLength(2); expect(arten([{ ...teilZ, ts: '2026-12-22T08:00:00.000Z' }, ganz])).toHaveLength(2)   // andere Fahrt, oder das erste Teil eine Stunde früher
  })
  it('findet Baustelle, Tag, Woche und Schicht auf jedem der drei Wege der App', () => {
    const w = { baustelle: 'Musterstadt Gbf', tag: '2026-12-23', kw: 'KW 52', objekt: 'schicht:0-2' }
    expect(eins('bestaetigung', 'schicht_bestaetigt', { ref: { weekTag: WOCHE, schichtKey: 'b0:t2:p1' }, details: { maId: 'erika-beispiel' } })).toMatchObject({ ...w, person: 'Erika Beispiel', nach: 'einsatzleitung', gleis: 'g3', text: 'Erika Beispiel hat zugesagt: Musterstadt Gbf, Mi 23.12.' })
    expect(eins('bestaetigung', 'schicht_abgelehnt', { ref: { zuweisungRef: WOCHE + ':0:2:0' } })).toMatchObject(w)
    expect(eins('plan', 'schicht_entfernt', { details: { schicht: WOCHE + '_0_2', funktion: 'Büp' } })).toMatchObject({ ...w, text: 'Eine Person aus der Schicht genommen: Musterstadt Gbf, Mi 23.12. (Bahnübergangsposten). Der Platz ist offen.' })
    expect(eins('plan', 'schicht_entfernt', { details: { woche: '14.12-20.12.26', block: 0, tag: 2 } }).objekt).toBeUndefined()   // andere Woche: kein Ding dieser Woche
  })
  it('« Feierabend » steht an der Baustelle der Schicht, mit der Person ; die Zeile kommt aus der App (liveSpur1225)', () => {
    const e = eins('einsatzsteuerung', 'ma_status_gemeldet', { rolle: 'mitarbeiter', akteur: 'Erika Beispiel', ref: WOCHE + ':0:2:erika-beispiel', nachher: 'Feierabend' }); expect(e).toMatchObject({ baustelle: 'Musterstadt Gbf', tag: '2026-12-23', objekt: 'schicht:0-2', person: 'Erika Beispiel', nach: 'baustelle', gleis: 'g4' }); expect(e.text).toMatch(/^Feierabend gemeldet/)
    expect(eins('einsatzsteuerung', 'ma_status_nachgemeldet', { ref: WOCHE + ':0:2:erika-beispiel', nachher: 'unterwegs' }).text).toMatch(/^Unterwegs gemeldet/)
  })
  it('Lohn bleibt zu: kein Name, kein Wer, kein Inhalt, auch bei Bereichen, die nur roh so heißen', () => {
    for (const [d, a] of [['zeitbefund', 'ist_gesetzt'], ['statistik', 'lohnkosten_hinterlegt'], ['geld', 'x'], ['lohnfreigabe', 'x']]) { const e = eins(d, a, { details: { maId: 'erika-beispiel', stunden: 9 } }); expect(e).toMatchObject({ geschlossen: true, wer: null, nach: 'lohn' }); expect(JSON.stringify(e)).not.toMatch(/Erika|Max|erika|9 Std/) }
  })
  it('ein Antrag nennt keine Person, eine Meldung keinen Absender', () => { expect(eins('antraege', 'antrag_eingereicht', { details: { maId: 'erika-beispiel' } })).toMatchObject({ text: 'Antrag eingereicht: der Inhalt bleibt geschlossen', geschuetzt: true }); expect(eins('antraege', 'antrag_eingereicht', { details: { maId: 'erika-beispiel' } }).personId).toBeUndefined(); expect(eins('notifications', 'notifications_gesendet', { details: { anzahl: 3 } })).toMatchObject({ wer: null, geschuetzt: true }) })
  it('eine Woche über Neujahr beginnt im alten Jahr', () => { expect(montagAusTag('28.12-03.01.27')).toBe('2026-12-28'); expect(eins('planung', 'plan_woche_ersetzt', { details: { woche: '28.12-03.01.27' } }).kw).toBe('KW 53') })
  it('liest durch die Tür der App, aufsteigend; leer ist leer, abgeschnitten wird gesagt, ausgeschaltet ist ein Fehler und keine Null', async () => {
    const K = kontextNeu({ jetzt: Date.UTC(2026, 11, 22, 9) }); K.werte.set('Q', { leitstand: { weeks: welt.wochen } }); K.werte.set('ST', {}); K.werte.set('IQ', { stammdatenMitarbeiter: welt.mitarbeiter })
    expect((await teil.rechne(K)).VERLAUF).toMatchObject({ anzahl: 0, von: null, ereignisse: [], abgeschnitten: false })
    T.liste = [E('plan', 'a', { ts: '2026-12-21T08:00:00Z' }), E('plan', 'b')]; T.ab = true; const V = (await teil.rechne(K)).VERLAUF; expect(V.ereignisse.map((e) => e.art)).toEqual(['plan.a', 'plan.b']); expect(V.abgeschnitten).toBe(true)
    T.aus = true; await expect(teil.rechne(K)).rejects.toThrow(/ausgeschaltet/)
  })
})
