// Avant le Ja : « könnte » ; après le Ja, le journal et les tâches : comme fait (le Chef, 26.12.2026).
import { describe, it, expect } from 'vitest'
import { alsVorschlag, alsGetan } from '../../vorschlagWort.js'
import { wegFuerVerlauf } from '../vertrag.js'
import { wegTitel } from '../../josan/antwort.js'

describe('Vorschlag und Ja', () => {
  it('ein Vorschlag sagt nie, dass es schon geschehen ist', () => {
    expect(alsVorschlag('1 Person springt ein, 1 Fahrzeug wechselt')).toBe('1 Person könnte einspringen, 1 Fahrzeug würde wechseln')
    expect(alsVorschlag('3 Personen springen ein, 2 Fahrzeuge wechseln (in 10 Schichten)')).toBe('3 Personen könnten einspringen, 2 Fahrzeuge würden wechseln (in 10 Schichten)')
    expect(alsVorschlag('Ida Beispiel springt ein')).toBe('Ida Beispiel könnte einspringen')
    for (const t of ['Ida Beispiel springt nicht ein', 'Springt niemand ein, fallen 8 Std. aus.', 'Nacharbeiten', '']) expect(alsVorschlag(t)).toBe(t)
    expect(wegTitel({ p: [1, 2], f: [3], wahl: [] })).toBe('2 Personen könnten einspringen, 1 Fahrzeug würde wechseln')
  })
  it('nach dem Ja steht es im Verlauf wieder als geschehen, auch bei einer neuen Stadt mit alter App-Sprache', () => {
    for (const t of ['1 Person springt ein, 1 Fahrzeug wechselt', '3 Personen springen ein']) expect(alsGetan(alsVorschlag(t))).toBe(t)
    const wahl = { titel: 'Ersatz: Ida Beispiel könnte einspringen', weg: 'Ida Beispiel springt ein', fall: 'f1', grund: 'Sie ist frei.', schichten: [{ personen: [{ name: 'Ida Beispiel' }], fahrzeug: null }], faelltAus: [] }
    expect(wegFuerVerlauf(wahl)).toMatchObject({ titel: 'Ersatz: die Person springt ein', nur: 'die Person springt ein' })
  })
  it('Motor, Zwilling, Nacht und Ersatz: vor dem Ja könnte, danach dieselbe Kennung wie vorher', async () => {
    const [{ wegTitel }, { tutWort }, { aufgabeAus }, { kennungVon }] = await Promise.all([import('../../../zwillingNeu/entscheidung/worte.js'), import('../../../einsatzsteuerung/besterPlan/sicht.js'), import('../../../zwillingFolgen/kette.js'), import('../einmal.js')])
    const w = wegTitel('1 Person könnte einspringen, 1 Fahrzeug würde wechseln', [{ name: 'Ida Beispiel' }], [{ name: 'XX-UE 1' }])
    expect(w).toBe('Ida Beispiel könnte einspringen, XX-UE 1 käme dazu'); expect(alsGetan(w)).toBe('Ida Beispiel springt ein, XX-UE 1 kommt dazu')
    expect(kennungVon(alsGetan(w))).toBe(kennungVon('Ida Beispiel springt ein, XX-UE 1 kommt dazu'))
    expect([tutWort('springt ein als Helfer'), tutWort('fährt XX-UE 1'), tutWort('Bett suchen')]).toEqual(['könnte als Helfer einspringen', 'könnte XX-UE 1 fahren', 'Bett suchen'])
    const a = (titel) => aufgabeAus({ sicht: { loesung: { da: true } }, plan: { titel, zeilen: [] }, schluessel: 'k' })
    expect(a('1 Person könnte einspringen').clientRequestId).toBe(a('1 Person springt ein').clientRequestId)
  })
})
