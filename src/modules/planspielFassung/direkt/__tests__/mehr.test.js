// C2-ANSCHLUSS-PLAN : cinq questions sans case vide, et ce que la carte sait en plus. Tout est inventé.
import { describe, expect, it } from 'vitest'
import { fuenfVon, mehrVon } from '../form/mehr.js'
import { ding } from '../form/ding.js'

describe('planspielFassung · direkt · mehr', () => {
  it('eine eingetragene Antwort bleibt Wort für Wort; keine Frage bleibt leer, bei keiner Art', () => {
    const f = { geplant: 'A', getan: 'B', beweise: 'C nicht gelesen', fehlt: 'Nichts.', geste: 'E' }; expect(fuenfVon({ art: 'schicht', fuenf: f })).toEqual(['A', 'B', 'C nicht gelesen', 'Nichts.', 'E'])
    for (const art of ['schicht', 'person', 'signal', 'ablauf', 'antrag', 'beleg', 'dokument', 'nachricht', 'pruefung', undefined]) for (const zustand of ['ok', 'offen', 'blockiert', 'ohne', undefined]) for (const x of fuenfVon({ art, zustand })) expect(x, `${art} ${zustand}`).toMatch(/\p{L}{3}/u)
  })
  it('die Lücke wird aus derselben Sache beantwortet, nie erfunden: ohne Angabe steht es da', () => {
    expect(fuenfVon({ art: 'signal', zustand: 'blockiert', frist: '03.12.2026', kurz: 'seit 03.12.2026', grund: 'Der Nachweis wurde nicht erneuert.', gesten: [{ name: 'Dokumente öffnen' }], fuenf: { fehlt: 'Der Nachweis wurde nicht erneuert.' } })).toEqual(['Zu erledigen bis 03.12.2026.', 'In der App nichts eingetragen.', 'Die App hat es selbst gemeldet, seit 03.12.2026.', 'Der Nachweis wurde nicht erneuert.', 'Dokumente öffnen'])
    expect(fuenfVon({ art: 'nachricht', zustand: 'offen', verantwortlich: 'Einsatzleitung', bedingungen: [{ name: 'Gesendet', zustand: 'ok' }, { name: 'Gelesen', zustand: 'offen' }] })).toEqual(['Keine Frist eingetragen.', 'Gesendet.', 'Gesendet.', 'Gelesen', 'Dran ist: Einsatzleitung.'])
    expect(fuenfVon({ art: 'beleg', zustand: 'ohne', grund: 'Erst nach der Schicht fällig.', fuenf: { getan: 'Nichts.', beweise: 'Keine.' } }).slice(1, 3)).toEqual(['Noch nichts. Erst nach der Schicht fällig.', 'Noch nichts. Erst nach der Schicht fällig.'])
    expect(fuenfVon({ art: 'dokument', zustand: 'ok', fuenf: { geste: 'Keine' } })[4]).toBe('Hier ist gerade nichts zu tun.')
  })
  it('jede Ursache mit dem, der dran ist, und der Frist; das Wichtigste zuerst; nichts doppelt', () => {
    const m = mehrVon({ name: 'Bau 1', unter: 'Mi', titel: 'Nachweis Bau 1, 02.03.2026', punkte: [{ titel: '2 Zusagen fehlen', ursache: 'Noch keine Antwort.', zustaendig: 'Einsatzleitung', frist: 'heute, 07:00 Uhr' }, { titel: '2 Zusagen fehlen', ursache: 'Noch keine Antwort.', zustaendig: 'Einsatzleitung', frist: 'heute, 07:00 Uhr' }],
      fragen: [{ frage: 'Was fehlt?', antwort: ['x'] }, { frage: 'Wer fährt an welchem Tag?', antwort: ['Mo: Ada', 'Di: frei'] }], teile: Array.from({ length: 10 }, (_, i) => ({ name: 'Beleg ' + i })), vierDaten: [{ name: 'Durchführung', zeilen: [{ name: 'Wirkung', text: '1' }, { name: 'Meldung', text: '02.03.2026 06:10' }, { name: 'Letzte Prüfung', text: 'nicht hinterlegt' }] }] })
    expect(m.map((x) => x.k)).toEqual(['ursache', 'titel', 'frage', ...Array(9).fill('teil'), 'stand']); expect(m[0].text).toBe('2 Zusagen fehlen: Noch keine Antwort. · dran: Einsatzleitung · bis: heute, 07:00 Uhr'); expect(m[2].text).toBe('Wer fährt an welchem Tag? Mo: Ada · Di: frei'); expect(m[11].text).toBe('und 2 weitere'); expect(m[12].text).toBe('Durchführung: Meldung 02.03.2026 06:10')
    expect(mehrVon({ name: 'Bau 1', unter: '02.03.2026', titel: 'Bau 1, 02.03.2026' })).toEqual([]); expect(mehrVon({})).toEqual([])
  })
  it('zehn Handgriffe und vierzig Verbindungen haben Platz', () => { const d = ding({ art: 'fahrzeug', name: 'X', gesten: Array.from({ length: 9 }, (_, i) => ({ name: 'G' + i })), links: Array.from({ length: 30 }, (_, i) => 'a:' + i) }, 'fuhrpark', (x) => x); expect(d.h).toHaveLength(9); expect(d.l).toHaveLength(30) })
})
