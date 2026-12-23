// Cas « Aufgaben sind überfällig » : une tâche déjà donnée n'est pas à redonner ; l'étape de maintenant est la melden (constat C4-ABNAHME-3, 23.12.2026).
import { describe, it, expect } from 'vitest'
import { aufgabe } from '../faelle/buero.js'
const FW = { fakten: () => [], startF: (ort, text, x, stand) => ({ ort, text, stand }), de: (t) => t, iso: (t) => t, vl: () => [], ORTP: { lnb: 'ln', teamleiter: 'teamleiter' }, ablaufKat: (id, schritt) => ({ id, schritt, schritte: [{ nr: schritt, profil: 'einsatzleiter', ort: 'einsatzleitung' }] }) }
const H = { nachFrist: (l) => l, gemeldet: () => [] }
const fall = (t) => aufgabe({ K: { heute: '2026-12-22' }, FW, H, E: { todos: [{ id: 't1', titel: 'Termin klären', deadline: '2026-12-20', status: 'zugewiesen', ...t }] } })
describe('überfällige Aufgabe', () => {
  it('déjà donnée : « als erledigt melden », chez celui qui la porte vraiment, pas chez le profil d’exemple du catalogue', () => {
    expect(fall({ besitzerRolle: 'lnb' }).ablauf).toEqual({ id: 'd4_todo_selbst_aufgabe', schritt: 3, schritte: [{ nr: 3, profil: 'lnb', ort: 'ln' }] })
    expect(fall({ besitzerId: 'konto-a' }).ablauf.schritte[0]).toEqual({ nr: 3, profil: 'teamleiter', ort: 'teamleiter' })
  })
  it('à personne : « an eine Abteilung zuweisen », comme avant', () => { expect(fall({}).ablauf).toMatchObject({ id: 'd1_koordination_aufgabe_zuweisen_und_pruefen', schritt: 1 }) })
})
