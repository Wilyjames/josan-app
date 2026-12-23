// A8 : une cause, une ligne. Vrais modèles de l'app, données inventées.
import { describe, expect, it } from 'vitest'
import { modell as statistiker } from '../../../planspiel1215/lesen/innen/modell1222/domaenen/statistiker.js'
import { modell as chefin } from '../../../planspiel1215/lesen/innen/modell1222/domaenen/chefin.js'
import { modell as signale } from '../../../planspiel1215/lesen/innen/modell1222/domaenen/signale.js'
import { buendeln, mitFahrern, mitSchicht } from '../form/buendeln.js'
import { ding } from '../form/ding.js'

const kosten = [...Array.from({ length: 80 }, (_, i) => ({ id: 'k' + i, bezeichnung: 'Werkzeug ' + i, betrag: 10.5 + i, datum: '2027-01-04', vorschlag: null, ziel: 'alle' })), { id: 'x1', bezeichnung: 'Miete', betrag: 5, datum: '2027-01-04', vorschlag: null, ziel: 'fehlt' }]
const meldung = (id, typ, tag, mehr = {}) => ({ id, typ, titel: 'Hinweis', created_at: `${tag}T08:00:00Z`, ziel: { view: 'plan' }, an: 'dispo:einsatzleiter', ...mehr })
describe('buendeln', () => {
  it('80 gleiche Kosten sind eine Zeile, die sich öffnet; eine andere Ursache bleibt eigen; kein Betrag im Kopf', () => {
    const o = statistiker({ gelesen: { kostenOffen: kosten, ergebnisse: [], befunde: [] }, heute: '2027-01-05', profil: 'chefin', rechte: ['plan', 'statzuord'] }).objekte; expect(o).toHaveLength(81)
    const b = buendeln(o, 'statistiker'); expect(b).toHaveLength(2); const g = b.find((x) => x.mitglieder)
    expect(g).toMatchObject({ name: '80 Kosten ohne Baustelle', grund: 'Vorschlag: auf alle Baustellen verteilen', zustand: 'offen' }); expect(g.auch).toHaveLength(80); expect(g.mitglieder[0][1]).toMatch(/€/); expect(`${g.name}${g.grund}${JSON.stringify(g.fuenf)}`).not.toMatch(/€/)
    const d = ding(g, 'statistiker', (x) => x); expect(d.m).toHaveLength(80); expect(d.m[0]).toHaveLength(3); expect(buendeln(o, 'finanzen')).toHaveLength(81)
  })
  it('gleiche Meldungen einer Stufe sind eine Zeile; ohne Eingangsdatum steht, warum es keine Frist gibt', () => {
    const M = [meldung('a', 'baustellen_hinweis', '2027-01-02'), meldung('b', 'baustellen_hinweis', '2027-01-04'), meldung('c', 'anderer_hinweis', '2027-01-04', { titel: 'Etwas anderes' })]
    const o = signale({ gelesen: { meldungen: M, baustellen: [], mitarbeiter: [] }, heute: '2027-01-05', profil: 'chefin', rechte: ['plan', 'statzuord'] }).objekte; expect(o).toHaveLength(3)
    const b = buendeln(o, 'signale'); expect(b).toHaveLength(2); for (const x of b) expect(x.frist).toBeTruthy()
    const g = b.find((x) => x.mitglieder); expect(g.name).toBe('2 × Baustellen-Hinweis'); expect(g.grund).toBe('Die älteste ist seit 3 Tagen offen'); expect(g.auch.sort()).toEqual(['signal:a', 'signal:b'])
  })
  it('ohne Eingangsdatum: der Satz sagt, warum', () => { const [o] = buendeln(signale({ gelesen: { meldungen: [{ ...meldung('a', 'baustellen_hinweis', '2027-01-02'), created_at: null }], baustellen: [], mitarbeiter: [] }, heute: '2027-01-05', profil: 'chefin', rechte: [] }).objekte, 'signale'); expect(o).toMatchObject({ stufe: 'ohne_frist', frist: null }); expect(o.grund).toMatch(/Eingangsdatum fehlt/) })
  it('verschiedene Stufen und verschiedene Zustände werden nie vermischt', () => {
    const x = (id, stufe, zustand) => ({ id: 'signal:' + id, name: 'T – Ort ' + id, stufe, zustand, frist: '01.02.2027', grund: 'g', gesten: [], links: ['baustelle:' + id], verantwortlich: 'W' + id })
    const b = buendeln([x(1, 'heute', 'offen'), x(2, 'heute', 'offen'), x(3, 'ueberfaellig', 'blockiert')], 'signale'); expect(b.map((q) => q.name)).toEqual(['2 × T', 'T – Ort 3']); expect(b[0]).toMatchObject({ links: ['baustelle:1', 'baustelle:2'], verantwortlich: 'W1, W2', mitglieder: [['Ort 1', 'g', '01.02.2027', 'signal:1'], ['Ort 2', 'g', '01.02.2027', 'signal:2']] })
  })
  it('Auskünfte stehen in einer einzigen Zeile, zugeklappt, mit ihrer Zahl; offen: jede Art einmal', () => {
    const M = [...Array.from({ length: 599 }, (_, i) => meldung('t' + i, 'kraftstoff_freigabe', '2027-01-04', { ziel: { view: 'fuel', maId: 'm' + (i % 7) } })), meldung('r', 'recht_geaendert', '2027-01-04'), meldung('n', 'ma_notfall', '2027-01-05')]
    const b = buendeln(signale({ gelesen: { meldungen: M, baustellen: [], mitarbeiter: [] }, heute: '2027-01-05', profil: 'chefin', rechte: ['plan'] }).objekte, 'signale'); expect(b).toHaveLength(2)
    const a = b.find((x) => x.stufe === 'auskunft'); expect(a).toMatchObject({ name: '600 Auskünfte', zustand: 'ohne', frist: null }); expect(a.mitglieder.map((x) => x.slice(0, 2))).toEqual([['Tankfreigabe erteilt', '599 Meldungen'], ['Rechte geändert', '1 Meldung']])
    expect(a.auch).toHaveLength(8); expect(ding(a, 'signale', (x) => x).m).toHaveLength(2)
  })
  it('was der Server geschlossen hat, steht in einer eigenen Zeile, nicht bei den Auskünften; TÜV nennt sein Fahrzeug', () => {
    const selbstErledigt = ['a', 'b'].map((id) => meldung('e' + id, 'schicht_zuweisung', '2026-12-20', { zurueckgezogen_am: '2027-01-05T08:27:00Z', daten: { zurueck_grund: 'vorbei', zurueck_weil: 'die Schicht vorbei ist' } }))
    const M = [meldung('k', 'kraftstoff_freigabe', '2027-01-04'), meldung('t', 'fz_tuev', '2027-01-04', { text: 'WI-BN 123 — TÜV läuft ab (01.02.2027).' })]
    const o = signale({ gelesen: { meldungen: M, selbstErledigt, baustellen: [], mitarbeiter: [] }, heute: '2027-01-05', profil: 'chefin', rechte: ['antr'] }).objekte, b = buendeln(o, 'signale')
    expect(b.map((x) => x.name)).toEqual(expect.arrayContaining(['1 Auskunft', '2 Meldungen haben sich heute von selbst erledigt', 'TÜV wird fällig – WI-BN 123, bis 01.02.2027'])); expect(b).toHaveLength(3)
    expect(b.find((x) => x.zustand === 'ok').mitglieder[0].slice(1, 2)).toEqual(['Erledigt, von selbst, um 09:27 Uhr, weil die Schicht vorbei ist'])
  })
  it('TÜV abgelaufen ist eine eigene Zeile, vorn und rot; jede nennt Kennzeichen, Datum und wer fährt; ein Fahrzeug steht einmal da', () => {
    const f = (id, bis, stufe, an, kz) => meldung(`fz-tuev:${id}:${bis}:${stufe}:${an}`, 'fz_tuev', '2027-01-02', { titel: stufe === 'abgelaufen' ? 'TÜV ist ABGELAUFEN' : 'TÜV läuft ab', text: `${kz} — TÜV (${bis})` })
    const M = [f('f1', '2027-01-30', 30, 'a', 'WI-AB 1'), f('f1', '2027-01-30', 7, 'b', 'WI-AB 1'), f('f2', '2026-12-20', 'abgelaufen', 'a', 'WI-AB 2'), f('f3', '2027-01-03', 7, 'a', 'WI-AB 3')]
    const o = signale({ gelesen: { meldungen: M, baustellen: [], mitarbeiter: [] }, heute: '2027-01-05', profil: 'chefin', rechte: ['antr'] }).objekte; expect(o).toHaveLength(3)
    const w = (id, namen) => ({ id: 'fahrzeug:' + id, name: 'X', woche: ['2027-01-04', '2027-01-05', '2027-01-06'].map((tag, i) => ({ tag, zustand: namen[i] ? 'vergeben' : 'frei', name: namen[i] || null })) })
    const b = buendeln(mitFahrern(o, { objekte: [w('f1', ['Gestern', 'Muster A', 'Muster B']), w('f2', ['Gestern'])] }, '2027-01-05'), 'signale'); expect(b).toHaveLength(2)
    const weg = b.find((x) => x.vorn), bald = b.find((x) => !x.vorn)
    expect(weg).toMatchObject({ name: '2 × TÜV abgelaufen: WI-AB 2, WI-AB 3', zustand: 'blockiert', stufe: 'ueberfaellig', grund: 'Abgelaufen, die älteste seit 20.12.2026' })
    expect(weg.mitglieder.map((x) => x.slice(0, 2))).toEqual([['WI-AB 2, seit 20.12.2026', 'Abgelaufen seit 20.12.2026. Bis Sonntag fährt niemand damit.'], ['WI-AB 3, seit 03.01.2027', 'Abgelaufen seit 03.01.2027. Wer damit fährt, ist nicht gelesen.']])
    expect(bald.name).toBe('TÜV wird fällig – WI-AB 1, bis 30.01.2027'); expect(bald.grund).toMatch(/Bis Sonntag fährt damit: Muster A, Muster B\.$/); expect(bald.frist).toBe('30.01.2027')
    expect(mitFahrern(o, { objekte: [{ ...w('f1', []), woche: [] }] }, '2027-01-05')[0].grund).toMatch(/nicht gelesen/)
  })
  it('Absage und Notfall stehen vorn, mit Baustelle, Tag und Schicht; der Grund der Absage wird nie gezeigt', () => {
    const M = [meldung('a', 'ma_absage', '2027-01-04', { text: '✋ ABSAGE · Muster Nord · Mi 06.01.: bin krank' }), meldung('n', 'ma_notfall', '2027-01-04', { prioritaet: 'kritisch', text: '🚨 NOTFALL-STANDORT von Muster A: https://x' }), meldung('z', 'antrag_neu', '2027-01-04')]
    const o = signale({ gelesen: { meldungen: M, baustellen: [], mitarbeiter: [{ id: 'm1', name: 'Muster A' }] }, heute: '2027-01-05', profil: 'chefin', rechte: ['plan', 'antr'] }).objekte
    const b = mitSchicht(o, [{ art: 'schicht', name: 'Muster Süd', unter: '04.01.2027, 06:00–14:00', links: ['mitarbeiter:m1'] }, { art: 'schicht', name: 'Falscher Tag', unter: '05.01.2027, 06:00', links: ['mitarbeiter:m1'] }])
    const a = b.find((x) => x.id === 'signal:a'), n = b.find((x) => x.id === 'signal:n')
    expect(a.name).toBe('Absage eines Mitarbeiters – Muster Nord, 06.01.2027'); expect(JSON.stringify(b)).not.toMatch(/krank|maps|https/); expect(n.name).toBe('Notfall eines Mitarbeiters – Muster A'); expect(n.grund).toMatch(/Schicht an dem Tag: Muster Süd\.$/)
    expect([a.vorn, n.vorn, b.find((x) => x.id === 'signal:z').vorn]).toEqual([true, true, undefined])
  })
  it('unbestätigte Schichten sind eine Zeile mit ihrer Summe; alte Rückmeldungen sind Auskünfte; Nachrichten: die neueste zuerst', () => {
    const st = (i, n) => meldung('s' + i, 'statistik_daten_unvollstaendig', '2027-01-02', { prioritaet: 'info', text: `[2026-12] Muster ${i}: Datenqualität 40 % — ${n} Schichten nicht bestätigt — Lohn vorläufig.` })
    const M = [st(1, 5), st(2, 1), meldung('z', 'ziel_rueckmeldung', '2026-11-01'), meldung('n1', 'chat_nachricht', '2027-01-02'), meldung('n2', 'chat_nachricht', '2027-01-04'), meldung('n3', 'chat_nachricht', '2027-01-03')]
    const b = buendeln(signale({ gelesen: { meldungen: M, baustellen: [], mitarbeiter: [] }, heute: '2027-01-20', profil: 'chefin', rechte: ['plan', 'unbest'] }).objekte, 'signale')
    expect(b.find((x) => /Schichten/.test(x.name))).toMatchObject({ name: '2 Baustellen: Schichten nicht bestätigt', grund: expect.stringMatching(/^6 Schichten warten auf eine Bestätigung/), verantwortlich: 'Einsatzleitung' }); expect(JSON.stringify(b)).not.toMatch(/Lohn/)
    expect(b.find((x) => x.stufe === 'auskunft').name).toBe('1 Auskunft'); expect(b.find((x) => /Nachrichten/.test(x.name)).auch).toEqual(['signal:n2', 'signal:n3', 'signal:n1'])
  })
  it('Anträge: eine Zeile mit den Arten, der ältesten und dem Knopf zur Liste; Nachrichten: Knopf zu den Gesprächen; kein Name, kein Motiv, keine Lohnsache', () => {
    const a = (id, titel, tag) => meldung(id, 'antrag_neu', tag, { titel, text: 'Muster A · GEHEIM', ziel: { view: 'antr' } }), M = [a('1', 'Neu: Urlaubsantrag', '2026-12-10'), a('2', 'Neu: Urlaubsantrag', '2026-12-20'), a('3', 'Neu: Krankmeldung', '2026-12-20'), a('4', 'Neu: Vorschuss-Antrag', '2026-12-20'), ...['n1', 'n2'].map((id) => meldung(id, 'chat_nachricht', '2027-01-04', { ziel: { view: 'msgs' } }))]
    const b = buendeln(signale({ gelesen: { meldungen: M, baustellen: [], mitarbeiter: [] }, heute: '2027-01-05', profil: 'chefin', rechte: ['antr', 'msgs'] }).objekte, 'signale'), x = b.find((q) => /Anträge/.test(q.name)), n = b.find((q) => /Nachrichten/.test(q.name))
    expect(x.name).toBe('3 Anträge warten auf eine Entscheidung'); expect(x.grund).toMatch(/^2 × Urlaub, 1 × Krankmeldung\. Der älteste ist seit \d+ Tagen überfällig$/); expect(x.gesten.map((g) => g.name)).toEqual(['Anträge öffnen']); expect(x.gesten[0].ziel).toBeTruthy()
    expect(n.name).toBe('2 ungelesene Nachrichten'); expect(n.gesten.map((g) => g.name)).toEqual(['Gespräche öffnen']); expect(JSON.stringify(b)).not.toMatch(/GEHEIM|Vorschuss|Muster A/)
  })
  it('auch bei der Geschäftsführung ist dieselbe Meldung eine Zeile', () => {
    const M = Array.from({ length: 40 }, (_, i) => meldung('s' + i, 'antrag_neu', '2026-12-30', { ziel: { view: 'antr', maId: 'm' + i } }))
    const o = chefin({ gelesen: { meldungen: M, baustellen: [], mitarbeiter: [] }, heute: '2027-01-05', profil: 'chefin', rechte: ['antr'] }).objekte, b = buendeln(o, 'chefin')
    expect(o).toHaveLength(40); expect(b).toHaveLength(1); expect(b[0]).toMatchObject({ name: '40 Anträge warten auf eine Entscheidung', zustand: 'blockiert' }); expect(b[0].auch).toHaveLength(40)
  })
})
