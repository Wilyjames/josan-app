// Z_zeit, la partie pure : semaines, jours de modification, réponses tardives, demandes de plein ; le filtre des montants. Données INVENTÉES.
import { describe, it, expect } from 'vitest'
import { planTeil, istTeil, antwTeil, tankTeil, bettTeil, appTeil, nachMatrix } from '../form/zeit.js'
import { fuerProfil } from '../ohneBetraege.js'

const MH = '2026-12-21', W1 = '2026-12-07', W2 = '2026-12-14'
const netto = (u) => ({ '07:00 - 15:00': 450 })[u] ?? null
describe('Z_zeit, rein', () => {
  it('nach: berührt am oder nach W+7 zählt, ohne Datum zählt als später, die laufende Woche hat noch nichts danach', () => {
    const m = nachMatrix(new Map([[W1, [['2026-12-13', 2], ['2026-12-14', 1], ['2026-12-21', 1], [null, 1]]], [MH, [['2026-12-21', 4]]], ['2026-12-28', [['2026-12-21', 9]]]]), MH)
    expect(m).toEqual({ nach: { [W1]: [3, 2], [MH]: [] }, zeilen: { [W1]: 5, [MH]: 4 } })
  })
  it('Plan: Personen mal Nettodauer der App, ohne Uhrzeit extra gezählt, eine kaputte Zeile fällt allein heraus', () => {
    const p = planTeil([['2026-12-08', '07:00 - 15:00', 'geplant', 2, '2026-12-01', '2026-12-15', '2026-12-15', 3], ['2026-12-09', 'offen', 'geplant', 4, '2026-12-16', null, '2026-12-16', 1], ['2026-12-15', '07:00 - 15:00', 'abgeschlossen', 1, null, null, null, 1], ['', '07:00 - 15:00', 'geplant', 1, null, null, null, 1]], { montag: MH, netto, kette: [[W1, 1, 44], [W1, 2, null]] })
    expect(p.wochen).toEqual([[W1, 45, 45, 10, 4, 4, 1, 3, 3], [W2, 7.5, 0, 1, 0, 1, 0, 0, 0]]); expect(p.pruef).toEqual([[W1, 45, 44, 45, null]]); expect(p.nach[W1]).toEqual([4, 0])
  })
  it('Ist: über Mitternacht, ohne Ende keine Stunden; ohne Wochenplan null statt 0 Einsätze', () => {
    const i = istTeil([['07.12-13.12.26', '22:00', '06:00', 'ok', '2026-12-13', 480, 2], ['07.12-13.12.26', '07:00', null, 'offen', null, 0, 1], ['kaputt', '07:00', '08:00', 'ok', null, 0, 1]], ['2026-12-08', '2026-12-13'], { montag: MH, einsaetze: null })
    expect(i.wochen).toEqual([[W1, 16, 3, 2, 8, null]]); expect(i.nach[W1]).toEqual([1, 1]); expect(i.gemeldetVon).toBe('2026-12-08')
  })
  it('Antworten: spät heißt erst nach dem Montag W+7 bekannt; wer in D1 fehlt, wird gezählt, nicht zugeordnet', () => {
    const t = (s) => Date.parse(s), a = antwTeil([{ p: 0, montag: W1, st: 'z', ts: t('2026-12-08T09:00:00Z'), nach: 1000 }, { p: 0, montag: W1, st: 'a', ts: t('2026-12-15T09:00:00Z'), nach: 90000000 }, { p: 0, montag: W2, st: 'u', ts: null, nach: null }, { p: -1, montag: W1, st: 'z', ts: null, nach: null }], 7)
    expect(a).toMatchObject({ wochen: [W1, W2], p: { 0: [[0, 2, 1, 0, 2, 1], [1, 1, 0, 1, 0, 0]] }, ohneIndex: 1, spaetN: 2, ohneTag: 1, versand: 7, spaet: { 0: [[0, MH, 1, 1, 0, 1, 1], [1, null, 1, 0, 1, 0, 0]] } })
  })
  it('Tank, Unterkunft, App: gezählt, nichts erfunden', () => {
    const t = tankTeil([{ id: 'x', maId: 'm', createdAt: '2026-12-08T10:00:00Z', betragVorschlag: 10.5, betragFreigegeben: null, kmEinfach: 20, umwege: [], baustellen: ['B'], status: 'offen' }, { id: 'y', createdAt: '2026-12-08T10:00:00Z' }], { platz: () => 3, bsI: () => 1, geaendert: { x: '2026-12-14' }, belege: null, montag: MH })
    expect(t).toEqual({ alle: 2, zeilen: [['2026-12-08', 3, 1, 20, -1, null, ['€', 10.5, null], 'offen', 0]], status: { offen: 1, ohne: 1 }, belege: null, belegeMitZahl: null, nach: { [W1]: [1, 0] }, zeilenJeWoche: { [W1]: 1 } })
    expect(tankTeil([], { belege: [{ ts: 5, name: 'x' }, { ts: 5, liter: 40 }], montag: MH })).toMatchObject({ alle: 0, belege: 2, belegeMitZahl: 1 })
    expect(bettTeil([{ kostenEuro: 5, gebucht: {} }], [])).toMatchObject({ n: 1, mitPreis: 1, mitBuchung: 0, von: null }); expect(appTeil(null)).toBe(null); expect(appTeil({ kette: [], fest: [], n3: null, erst: {} })).toEqual({ kette: { zeilen: 0, wochen: [], von: null }, fest: { zeilen: 0, wochen: [], am: null }, aufnahmen: null })
  })
  it('Filter: ohne Tankgeld keine Tankanfrage, mit Tankgeld bleibt sie ; die Anzahl „mitPreis“ bleibt eine Anzahl', () => {
    const d3 = { zeit: { plan: null, tank: { zeilen: [['2026-12-08', 0, 0, 1, 1, 2, ['€', 912345.37, null], 'offen', 0]] }, bett: { n: 9, mitPreis: 7 }, nichtGelesen: { plan: 'nicht gelesen' } } }, D = { d1: {}, d2: {}, d3 }
    const el = fuerProfil(D, 'el').d3.zeit; expect(el.tank).toBe(null); expect(el.nichtGelesen).toEqual({ plan: 'nicht gelesen', tank: 'für dein Profil nicht sichtbar' }); expect(el.bett.mitPreis).toBe(7)
    expect(fuerProfil(D, 'kr').d3.zeit.tank).toEqual(d3.zeit.tank); expect(fuerProfil(D, 'gf').d3.zeit).toEqual(d3.zeit)
  })
})
