// Cas « Aufgaben sind überfällig » : une tâche déjà donnée n'est pas à redonner ; l'étape de maintenant est la melden (constat C4-ABNAHME-3, 23.12.2026).
import { describe, it, expect } from 'vitest'
import { aufgabe } from '../faelle/buero.js'
import { istUeberfaellig } from '../../../koordination/logic.js'
const FW = { fakten: () => [], startF: (ort, text, x, stand) => ({ ort, text, stand }), de: (t) => t, iso: (t) => t, vl: () => [], ORTP: { lnb: 'ln', teamleiter: 'teamleiter' }, ablaufKat: (id, schritt) => ({ id, schritt, schritte: [{ nr: schritt, profil: 'einsatzleiter', ort: 'einsatzleitung' }] }) }
const H = { nachFrist: (l) => l, gemeldet: () => [] }
const fall = (t) => aufgabe({ K: { heute: '2026-12-22', jetzt: Date.parse('2026-12-22T12:00:00Z') }, FW, H, E: { todos: [{ id: 't1', titel: 'Termin klären', deadline: '2026-12-20', status: 'zugewiesen', ...t }] } })
describe('überfällige Aufgabe', () => {
  it('déjà donnée : « als erledigt melden », chez celui qui la porte vraiment, pas chez le profil d’exemple du catalogue', () => {
    expect(fall({ besitzerRolle: 'lnb' }).ablauf).toEqual({ id: 'd4_todo_selbst_aufgabe', schritt: 3, schritte: [{ nr: 3, profil: 'lnb', ort: 'ln' }] })
    expect(fall({ besitzerId: 'konto-a' }).ablauf.schritte[0]).toEqual({ nr: 3, profil: 'teamleiter', ort: 'teamleiter' })
  })
  it('à personne : « an eine Abteilung zuweisen », comme avant', () => { expect(fall({}).ablauf).toMatchObject({ id: 'd1_koordination_aufgabe_zuweisen_und_pruefen', schritt: 1 }) })
  it('gleiche Zahl wie « Überfällige Aufgaben » : mit Uhrzeit ab dieser Uhrzeit, ein Tag ohne Uhrzeit gehört ganz dazu', () => {
    const jetzt = new Date('2026-12-22T12:00:00Z'), todos = [['a', '2026-12-20'], ['b', '2026-12-22T09:00:00Z'], ['c', '2026-12-22T15:00:00Z'], ['d', '2026-12-22T00:00:00.000Z'], ['e', '2026-12-21T00:00:00.000Z', 'geprueft'], ['f', null]].map(([id, deadline, status = 'zugewiesen']) => ({ id, titel: id, deadline, status }))
    const x = aufgabe({ K: { heute: '2026-12-22', jetzt: +jetzt }, FW, H, E: { todos } })
    expect(x.titel).toBe('2 Aufgaben sind überfällig'); expect(x.objekte).toEqual(['aufgabe:a', 'aufgabe:b']); expect(todos.filter((t) => istUeberfaellig(t, jetzt)).length).toBe(x.eintraege.length)
  })
})
