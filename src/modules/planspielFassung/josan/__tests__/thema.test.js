// Eine Frage nach einer Sorte : dieselben Einträge wie die Lage desselben Profils (MA-2, 23.12.2026). Erfundene Welt.
import { describe, it, expect } from 'vitest'
import { THEMEN, themaFrage } from '../thema.js'
import { themaOhneLage } from '../thema.js'
import { themaVon } from '../liegt.js'

const e = (regel, was, mehr = {}) => ({ id: `${regel}:${was}`, regel, was, wo: 'Probe Hof', wann: 'Mo 21.12.2026', warumDu: 'Deine Aufgabe', folge: 'Das Geld fehlt weiter', anzahl: 1, ziel: { view: 'finanzen', pfad: '/finanzen' }, geste: 'Rechnung öffnen', ...mehr })
const liste = (eintraege, mehr = {}) => ({ eintraege, danach: [], gruppen: [], vertagt: [], nichtGelesen: [], laedt: [], ...mehr }), texte = (f) => f.saetze.map((s) => s.text || s.karte.name)
describe('eine Sorte aus der Lage', () => {
  it('jedes Beispiel findet seine Sorte ; auch in der Mehrzahl ; eine andere Frage nicht', () => {
    for (const [id, t] of Object.entries(THEMEN)) expect([id, themaFrage(t.beispiel)]).toEqual([id, id])
    for (const [q, id] of [['Welche Rechnungen sind überfällig?', 'rechnung_ueberfaellig'], ['Wo fehlt noch ein Fahrzeug?', 'fahrzeug_fehlt'], ['Welche Projekte sind bald ausgeschöpft?', 'projekt_ausgeschoepft'], ['Wem fehlen Rechte?', 'rechte_fehlen']]) expect([q, themaFrage(q)]).toEqual([q, id])
    for (const q of ['Welche Fahrzeuge sind frei?', 'Welche Projekte laufen?', 'Welche Rechnung fehlt?', 'Welche Aufgaben sind überfällig?', 'Wer fehlt heute?']) expect([q, themaFrage(q)]).toEqual([q, null])
  })
  it('nur die Einträge der Sorte, auch die späteren, mit der Zahl der Lage', () => {
    const f = themaVon('rechnung_ueberfaellig')(liste([e('rechnung_ueberfaellig', 'Eine Rechnung ist nicht bezahlt'), e('ln_fehlt', 'LN fehlt')], { danach: [e('rechnung_ueberfaellig', 'Zweite', { anzahl: 2 })] }))
    expect(texte(f)).toEqual(['3 Rechnungen sind überfällig.', 'Eine Rechnung ist nicht bezahlt', 'Zweite', 'Quelle: deine Lage.']); expect(f.gesten.map((g) => g.text)).toEqual(['Zur Lage', 'Rechnung öffnen'])
  })
  it('nichts da ≠ nicht gelesen ; ein unvollständiges Profil sagt « mindestens »', () => {
    const f = themaVon('fahrzeug_fehlt'); expect(texte(f(liste([])))[0]).toBe('In deiner Lage steht gerade kein Einsatz ohne Fahrzeug.')
    for (const l of [liste([], { nichtGelesen: ['Fehlende Fahrzeuge'] }), liste([], { laedt: ['Aufgaben'] })]) expect(texte(f(l))[0]).toBe('Das ist gerade noch nicht gelesen.')
    expect(texte(f(liste([e('fahrzeug_bedarf', 'Es fehlt ein Fahrzeug')], { laedt: ['Aufgaben'] })))[0]).toMatch(/^Noch nicht alles gelesen\. Bisher: 1 Einsatz hat/)
    expect(texte(f(liste([e('fahrzeug_bedarf', 'Es fehlt ein Fahrzeug')], { gruppen: [{ regel: 'fahrzeug_bedarf', einheit: 'offene Punkte, mindestens' }] })))[0]).toMatch(/^Mindestens 1 Einsatz/)
  })
  it('leer : wer zuständig ist, steht dabei ; ohne die Messung des Zwillings nie « nichts »', () => {
    expect(texte(themaVon('fahrzeug_fehlt')(liste([]))).join(' ')).toMatch(/Dein Profil sieht vielleicht nicht alles\. Zuständig ist \S/)
    expect(themaOhneLage('rechnung_ueberfaellig').saetze[0].text).toBe('Das ist hier gerade nicht gelesen.'); expect(themaOhneLage('fahrzeug_fehlt')).toBe(null)
  })
  it('nie eine Sorte der Lohnabrechnung', () => { for (const t of Object.values(THEMEN)) for (const r of t.regeln) expect(r).not.toMatch(/lohn/) })
})
