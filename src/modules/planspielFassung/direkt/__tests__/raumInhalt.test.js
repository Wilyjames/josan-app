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
  it('Unterkunft, Bedarf: dieselbe Person auf zwei Baustellen ist eine Person mit zwei Fällen', () => {
    const p = (ma, b) => o(`bedarf:${ma}:${b}`, 'bedarf', 'offen', ['mitarbeiter:' + ma, 'baustelle:' + b], { name: 'Test ' + ma }), r = (l) => raumInhalt('unterkunft', l)('bedarf')
    expect(r([p('m1', 'A'), p('m1', 'B'), p('m2', 'A')])).toMatchObject({ satz: 'Jetzt: 3 Fälle bei 2 Personen.', zahl: { length: 3 } }); expect(r([p('m1', 'A'), p('m2', 'A')]).satz).toBe('Jetzt: 2 Personen.')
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
    expect(antwortMitDingen('An 2 Stellen geht es nicht weiter, 1 Sache ist noch offen', l, 'fuhrpark')).toBe('Geht nicht weiter: 1 Fahrzeug. Noch nicht erledigt: 1 Führerschein.')
    expect(antwortMitDingen('', l, 'fuhrpark')).toMatch(/^Geht nicht weiter/); expect(antwortMitDingen('', [], 'qm')).toBe(''); expect(antwortMitDingen('', l, 'zwilling')).toBe(''); expect(antwortMitDingen('Alles läuft', l, 'fuhrpark')).toBe('Alles läuft')
  })
  it('INFO-STANDARD: das Dringendste mit Ursache, Zuständigem, Handgriff und Frist ; der Rest nach dem nächsten Handgriff', () => {
    const d = (id, zustand, mehr) => ({ ...o(id, 'a', zustand), ...mehr }), g = (name) => ({ gesten: [{ name }] })
    const l = [d('fahrzeug:1', 'blockiert', { name: 'XX-UE 2', grund: 'Motor defekt' }), d('fahrzeug:2', 'blockiert', { name: 'XX-UE 1', grund: 'Der TÜV ist abgelaufen.', verantwortlich: 'Fuhrpark', frist: '2026-12-21', ...g('Neues TÜV-Datum eintragen') }),
      d('fahrzeug:3', 'offen', g('Übernahme-Protokoll aufnehmen')), d('fahrzeug:4', 'offen', g('Übernahme-Protokoll aufnehmen')), d('schein:1', 'offen', g('Führerschein eintragen')), d('fahrzeug:5', 'offen')]
    expect(antwortMitDingen('', l, 'fuhrpark')).toBe('Geht nicht weiter: 2 Fahrzeuge. Zuerst XX-UE 1: Der TÜV ist abgelaufen. Dran: Fuhrpark. Nächster Schritt: Neues TÜV-Datum eintragen. Frist: 21.12.2026. Noch zu tun: Übernahme-Protokoll aufnehmen (2 Fahrzeuge) und Führerschein eintragen (1 Führerschein). Außerdem noch nicht erledigt: 1 Fahrzeug.')
    expect(antwortMitDingen('', [d('fahrzeug:2', 'blockiert', { name: 'XX-UE 1', grund: 'XX-UE 1: TÜV abgelaufen', frist: '21.12.2026', ...g('Prüfen lassen') })], 'fuhrpark')).toBe('Geht nicht weiter: 1 Fahrzeug. XX-UE 1: TÜV abgelaufen. Nächster Schritt: Prüfen lassen. Frist: 21.12.2026.')
    // eine Ursache, eine Zeile ; eine sprechende Antwort behält ihren Satz und nennt das Dringendste
    const ab = (id, tag) => d(id, 'blockiert', { name: 'Musterort Bf', grund: 'Eine Person ist abwesend', frist: tag })
    expect(antwortMitDingen('2 von 9 Schichten kommen nicht weiter', [ab('schicht:2', '2026-12-24'), ab('schicht:1', '2026-12-23')], 'einsatzleitung')).toBe('2 von 9 Schichten kommen nicht weiter. Zuerst Musterort Bf: Eine Person ist abwesend (betrifft 2 Schichten). Frist: 23.12.2026.')
  })
  it('« ablehnen » steht nie allein als nächster Schritt', () => {
    const o = (gesten) => [{ id: 'anfrage:1', name: 'A', grund: 'Der TÜV endet vorher.', zustand: 'blockiert', verantwortlich: 'Kraftstoff', gesten: gesten.map((name) => ({ name })) }]
    expect(antwortMitDingen('', o(['Anfrage ablehnen', 'Neue Anfrage']), 'kraftstoff')).toContain('Nächster Schritt: Anfrage ablehnen oder Neue Anfrage.')
    expect(antwortMitDingen('', o(['Anfrage ablehnen']), 'kraftstoff')).toContain('Nächster Schritt: Anfrage ablehnen oder den Grund beheben.')
    expect(antwortMitDingen('', o(['Annehmen', 'Anfrage ablehnen']), 'kraftstoff')).toContain('Nächster Schritt: Annehmen.')
  })
})
