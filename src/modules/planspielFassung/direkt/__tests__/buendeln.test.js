// A8 : une cause, une ligne. Vrais modèles de l'app, données inventées.
import { describe, expect, it } from 'vitest'
import { modell as statistiker } from '../../../planspiel1215/lesen/innen/modell1222/domaenen/statistiker.js'
import { modell as chefin } from '../../../planspiel1215/lesen/innen/modell1222/domaenen/chefin.js'
import { modell as signale } from '../../../planspiel1215/lesen/innen/modell1222/domaenen/signale.js'
import { buendeln } from '../form/buendeln.js'
import { ding } from '../form/ding.js'

const kosten = [...Array.from({ length: 80 }, (_, i) => ({ id: 'k' + i, bezeichnung: 'Werkzeug ' + i, betrag: 10.5 + i, datum: '2027-01-04', vorschlag: null, ziel: 'alle' })), { id: 'x1', bezeichnung: 'Miete', betrag: 5, datum: '2027-01-04', vorschlag: null, ziel: 'fehlt' }]
const meldung = (id, typ, tag, mehr = {}) => ({ id, typ, titel: 'Hinweis', created_at: `${tag}T08:00:00Z`, ziel: { view: 'plan' }, an: 'dispo:einsatzleiter', ...mehr })
describe('buendeln', () => {
  it('80 gleiche Kosten sind eine Zeile, die sich öffnet; eine andere Ursache bleibt eigen; kein Betrag im Kopf', () => {
    const o = statistiker({ gelesen: { kostenOffen: kosten, ergebnisse: [], befunde: [] }, heute: '2027-01-05', profil: 'chefin', rechte: ['plan', 'statzuord'] }).objekte; expect(o).toHaveLength(81)
    const b = buendeln(o, 'statistiker'); expect(b).toHaveLength(2); const g = b.find((x) => x.mitglieder)
    expect(g).toMatchObject({ name: '80 Kosten ohne Baustelle', grund: 'Vorschlag: auf alle Baustellen verteilen', zustand: 'offen' }); expect(g.auch).toHaveLength(80); expect(g.mitglieder[0][1]).toMatch(/€/); expect(`${g.name}${g.grund}${JSON.stringify(g.fuenf)}`).not.toMatch(/€/)
    const d = ding(g, 'statistiker', (x) => x); expect(d.gl).toHaveLength(80); expect(d.gl[0]).toHaveLength(3); expect(buendeln(o, 'finanzen')).toHaveLength(81)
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
    expect(b.map((x) => x.name)).toEqual(expect.arrayContaining(['1 Auskunft', '2 Meldungen haben sich heute von selbst erledigt', 'TÜV wird fällig – WI-BN 123'])); expect(b).toHaveLength(3)
    expect(b.find((x) => x.zustand === 'ok').mitglieder[0].slice(1, 2)).toEqual(['Erledigt, von selbst, um 09:27 Uhr, weil die Schicht vorbei ist'])
  })
  it('auch bei der Geschäftsführung ist dieselbe Meldung eine Zeile', () => {
    const M = Array.from({ length: 40 }, (_, i) => meldung('s' + i, 'antrag_neu', '2026-12-30', { ziel: { view: 'antr', maId: 'm' + i } }))
    const o = chefin({ gelesen: { meldungen: M, baustellen: [], mitarbeiter: [] }, heute: '2027-01-05', profil: 'chefin', rechte: ['antr'] }).objekte, b = buendeln(o, 'chefin')
    expect(o).toHaveLength(40); expect(b).toHaveLength(1); expect(b[0]).toMatchObject({ name: '40 × Neuer Antrag', zustand: 'blockiert' }); expect(b[0].auch).toHaveLength(40)
  })
})
