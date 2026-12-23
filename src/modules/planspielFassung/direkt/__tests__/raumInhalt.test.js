// D10 bis D16 (C2-PLAN-ABNAHME) : die große Zahl eines Raums zählt, was sein Satz nennt, jedes einmal. Erfundene Welt.
import { describe, expect, it } from 'vitest'
import { antwortMitDingen, raumInhalt, zaehlt } from '../form/raumInhalt.js'
import { STUFEN } from '../teile/sakra.js'
const o = (id, stufe, zustand = 'ok', links = [], mehr = {}) => ({ id, stufe, zustand, links, name: id, ...mehr }), ids = (l) => l.map((x) => x.id)

describe('planspielFassung · direkt · raumInhalt', () => {
  it('D10 · Kraftstoff: ein Fahrzeug ohne Anfrage ist kein wartendes Geld', () => {
    const r = raumInhalt('kraftstoff', [o('bestand:fahrzeug', 'freigegeben', 'ok', [], { name: '1 Fahrzeug' }), o('anfrage:1', 'beleg', 'offen')])
    expect(r('freigegeben')).toMatchObject({ zahl: [], satz: 'Außerdem geführt, ohne offene Aufgabe: 1 Fahrzeug.' }); expect(r('beleg').satz).toBe('Jetzt: 1 Anfrage.')
  })
  it('D11 · Unterkunft: das ganze Haus zählt nicht neben seinen Betten ; D12 : der Satz passt zu freien Betten', () => {
    const r = raumInhalt('unterkunft', [...[1, 2, 3].map((i) => o('bett:u1:' + i, 'bewohnt')), o('haus:u1', 'bewohnt')])('bewohnt')
    expect(r.zahl).toHaveLength(3); expect(ids(r.dazu)).toEqual(['haus:u1']); expect(r.satz).toBe('Jetzt: 3 Betten. Das sind Betten in 1 Unterkunft.')
    expect(STUFEN.find((x) => x.id === 'zuweisen').text).not.toMatch(/das Bett fehlt/)
  })
  it('D13 · Fuhrpark: gültige Führerscheine begleiten, ein Fahrzeug und seine Panne sind eine Sache ; eine Panne ohne ihr Fahrzeug im Raum zählt', () => {
    const r = raumInhalt('fuhrpark', [o('fahrzeug:1', 'pruefen', 'blockiert'), o('schein:a', 'pruefen'), o('schein:b', 'pruefen', 'offen'), o('fahrzeug:5', 'werkstatt', 'blockiert', ['panne:9']), o('panne:9', 'werkstatt', 'offen', ['fahrzeug:5']), o('foto:9', 'werkstatt', 'ohne', ['panne:9']), o('panne:8', 'werkstatt', 'offen', ['fahrzeug:1'])])
    expect(ids(r('pruefen').zahl)).toEqual(['fahrzeug:1', 'schein:b']); expect(r('pruefen').satz).toBe('Jetzt: 1 Fahrzeug und 1 Führerschein. Geprüft und gültig: 1 Führerschein.')
    expect(ids(r('werkstatt').zahl)).toEqual(['fahrzeug:5', 'panne:8'])
  })
  it('D15 · Material: im Lager bereit ist nur, wovon etwas frei ist ; D16 : dieselbe Sache auf derselben Baustelle einmal', () => {
    const teile = [{ id: 'artikel:1', name: 'Absperrgitter', grund: 'Bestand 30', frei: 20 }, { id: 'artikel:2', name: 'Lampe', grund: 'Bestand 0', frei: 0 }, { id: 'artikel:3', name: 'Seil', grund: null, frei: null }, { id: 'verbrauch:7', name: 'Buchung' }]
    const r = raumInhalt('material', [o('artikel-ruhig', 'lager', 'ok', [], { teile }), o('bedarf:k', 'baustelle', 'ok', ['baustelle:B', 'artikel:1']), o('draussen:1:b', 'baustelle', 'offen', ['artikel:1', 'baustelle:B'])])
    expect(r('lager').zahl.map((x) => [x.id, x.name, x.grund])).toEqual([['artikel:1', 'Absperrgitter', 'Bestand 30.']]); expect(r('lager').satz).toBe('Jetzt: 1 Artikel. Ohne freien Bestand im Verzeichnis: 2 Artikel.')
    expect(ids(r('baustelle').zahl)).toEqual(['draussen:1:b'])
  })
  it('eine Fahrt, die nicht losfahren darf, steht nicht unter « Bereit zur Abfahrt » ; Abwesenheiten sind keine Schichten', () => {
    const r = raumInhalt('fahrgemeinschaft', [o('fahrgemeinschaft:1', 'abfahrt', 'blockiert'), o('fahrgemeinschaft:2', 'abfahrt'), o('fahrgemeinschaft:3', 'gefahren', 'blockiert')])
    expect([ids(r('abfahrt').zahl), ids(r('anpassen').zahl), ids(r('gefahren').zahl)]).toEqual([['fahrgemeinschaft:2'], ['fahrgemeinschaft:1'], ['fahrgemeinschaft:3']])
    expect(raumInhalt('wochenplan', [o('schicht:1', 'b'), o('abwesend:a:1', 'b'), o('abwesend:a:2', 'b')])('b').satz).toBe('Jetzt: 1 Schicht. Dazu 2 Abwesenheitstage.')
  })
  it('ein leerer Raum sagt nichts dazu ; zwei Sorten werden beide genannt ; ein Unbekanntes heißt Eintrag', () => {
    expect(raumInhalt('qm', [])('x')).toEqual({ zahl: [], dazu: [], satz: '' }); expect(zaehlt([o('schicht:1'), o('mitarbeiter:1'), o('mitarbeiter:2'), o('neu:1')], 'einsatzleitung')).toBe('1 Schicht, 2 Personen und 1 Eintrag')
  })
  it('die Antwort nennt Dinge statt Stellen, jedes einmal ; eine sprechende Antwort und der Zwilling bleiben', () => {
    const l = [o('fahrzeug:1', 'a', 'blockiert'), o('fahrzeug:1', 'b', 'blockiert'), o('schein:1', 'a', 'offen')]
    expect(antwortMitDingen('An 2 Stellen geht es nicht weiter, 1 Sache ist noch offen', l, 'fuhrpark')).toBe('Geht nicht weiter: 1 Fahrzeug. Noch offen: 1 Führerschein.')
    expect(antwortMitDingen('', l, 'fuhrpark')).toMatch(/^Geht nicht weiter/); expect(antwortMitDingen('', [], 'qm')).toBe(''); expect(antwortMitDingen('', l, 'zwilling')).toBe(''); expect(antwortMitDingen('Alles läuft', l, 'fuhrpark')).toBe('Alles läuft')
  })
})
