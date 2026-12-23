// C2-ANSCHLUSS-PLAN lot 5 : Wochenbilanz et groupe de la Disposition. Données INVENTÉES. En UTC et à Berlin, le même résultat.
import { describe, expect, it } from 'vitest'
import { bilanzDing, gruppeDinge, josanDing } from '../anschluss/woche.js'
import { computeWeek, weekEinsaetze } from '../../../../lib/woche.js'
import { belegeAuszug } from '../../../planspiel1215/host/innenW3Belege1222.js'
import * as DATENCENTER from '../../../datencenter/logic.js'

const MONTAG = '2099-03-02', leer = () => Array.from({ length: 7 }, () => null), zelle = (gemeldet, x) => leer().map((_, d) => (d === 2 ? { gemeldet, funktion: 'Sipo', ...x } : null))
const block = (name, leute, tag = {}) => ({ titles: Array(7).fill(name), days: Array.from({ length: 7 }, () => ({ uhrzeit: '06:00 - 14:00', ...tag })), mat: [], pers: leute.map((n) => ({ perDay: zelle(n) })) })
const WOCHE = { tag: '02.03-08.03.99', monday: '2099-03-01T23:00:00.000Z', blocks: [block('Bau Eins', ['Ada Muster', 'Ben Beispiel']), block('Bau Zwei', ['Ada Muster'])] }
const b = (x = {}) => ({ week: WOCHE, abwesend: () => false, abgelehnt: () => false, abschnitte: ['01', '02', '08', '09'], ...x }), texte = (o) => o.auskunft.map((z) => z.text)

describe('planspielFassung · direkt · anschluss · Woche und Gruppe', () => {
  it('Bilanz: dieselbe Zahl wie der Bildschirm, Abwesende und Absagen getrennt genannt', () => {
    const S = computeWeek(WOCHE, null, { basis: 'geplant' }), o = bilanzDing(b(), MONTAG); expect(S.schichten).toBe(3); expect(weekEinsaetze(WOCHE)).toHaveLength(3)
    expect(texte(o)[0]).toMatch(/^3 Schichten, 22:30 Stunden netto, 2 Mitarbeiter, \d+ Tage? auf Baustellen\.$/); expect(texte(o).join(' ')).toContain('Doppelt eingeplant: Ada Muster am Mittwoch.'); expect(o.zustand).toBe('offen')
    const w = texte(bilanzDing(b({ abwesend: (e) => e.gm === 'Ben Beispiel' }), MONTAG)); expect(w[0]).toContain('2 Schichten, 15:00 Stunden'); expect(w[1]).toBe('Nicht mitgezählt: 1 Schicht von Abwesenden.')
  })
  it('Bilanz: nur die Abschnitte des Profils, und ohne Schicht keine Karte statt einer 0', () => {
    expect(texte(bilanzDing(b({ abschnitte: ['08'] }), MONTAG))).toHaveLength(1); expect(bilanzDing(b({ abschnitte: [] }), MONTAG)).toBeNull(); expect(bilanzDing(b({ week: { ...WOCHE, blocks: [] } }), MONTAG)).toBeNull(); expect(bilanzDing(null, MONTAG)).toBeNull()
  })
  it('Gruppe: ungelesen, wer meine Nachricht nicht gelesen hat, offene Erinnerung; der Text nie', () => {
    const n = (id, von, x) => ({ id, von, ts: '2026-03-04T05:02:00Z', inhalt: { art: 'text', text: 'GEHEIM' }, ...x })
    const g = { mitglieder: [{ id: 'a', name: 'Ada Muster' }, { id: 'b', name: 'Ben Beispiel' }, { id: 'c', name: 'Cleo Fremd' }], nachrichten: [n('1', 'b'), n('2', 'a'), n('3', 'b', { zurueckgezogen_am: 'x', inhalt: null }), n('4', 'c', { inhalt: { art: 'erinnerung', text: 'GEHEIM' }, erledigt: false })], vermerke: [{ n: '2', p: 'b', g: '2026-03-04T06:00:00Z' }, { n: '2', p: 'c', z: '2026-03-04T06:00:00Z' }, { n: '4', p: 'a', g: '2026-03-04T06:00:00Z' }] }
    const r = gruppeDinge(g, 'a'); expect(r.map((x) => [x.stufe, x.o.id])).toEqual([['ungelesen', 'gruppe:neu'], ['ungelesen', 'gruppe:2'], ['aufgabe', 'gruppe:erinnerung:4']])
    expect(r[0].o.grund).toBe('Du hast 1 Nachricht noch nicht gelesen, von Ben Beispiel.'); expect(r[1].o.grund).toBe('1 von 2 haben sie gelesen. Es fehlen: Cleo Fremd.'); expect(r[0].o.unter).toBe('Zuletzt Ben Beispiel am 04.03.2026, 06:02 Uhr'); expect(JSON.stringify(r)).not.toContain('GEHEIM')
    expect(gruppeDinge(g, 'fremd')).toEqual([]); expect(gruppeDinge(null, 'a')).toEqual([])
  })
  it('Josan: wie viele Vorbereitungen auf ein Ja warten, nie der Satz; keine wartet: keine Karte', () => {
    const v = (stand, faelligAm) => ({ dauerauftragId: 'x', faelligAm, satz: 'GEHEIM', stand }), o = josanDing([v('wartet_auf_ja', '2026-03-04T05:00:00Z'), v('wartet_auf_ja', '2026-03-03T05:00:00Z'), v('ja', '2026-03-01T05:00:00Z')])
    expect([o.kurz, o.unter]).toEqual(['2 Vorbereitungen', 'Die älteste ist vom 03.03.2026, 06:00 Uhr']); expect(JSON.stringify(o)).not.toContain('GEHEIM'); expect(josanDing([v('nein', '')])).toBeNull(); expect(josanDing(null)).toBeNull()
  })
  it('Dateiname: der einer Rechnung ja, der eines Fotos und einer medizinischen Datei nie', () => {
    const lies = (fname) => belegeAuszug({ rechnungZuordnung: { [`${WOCHE.tag}|0`]: { nr: 'R-1', fname, fileId: 'f1', ts: '2099-03-03T08:00:00Z' } }, fotos: { [`${WOCHE.tag}|0`]: [{ id: 'x', name: 'GEHEIM.jpg', fname: 'GEHEIM.jpg', fileId: 'f2', ts: '2099-03-03T08:00:00Z' }] } }, { R: DATENCENTER, kategorien: ['rechnung', 'foto'], profil: 'chefin', weeks: [WOCHE], overlay: {}, status: {} }).zeilen
    const z = lies('uebung-rechnung.pdf'); expect(z.find((x) => x.kategorie === 'rechnung').dateiname).toBe('uebung-rechnung.pdf'); expect(JSON.stringify(z)).not.toContain('GEHEIM')
    expect(lies('attest-uebung.pdf').find((x) => x.kategorie === 'rechnung').dateiname).toBeNull()
  })
})
