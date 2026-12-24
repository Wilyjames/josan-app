// 24.12.2026 (Z1) : eine Quelle, die noch unterwegs ist, heißt „wird gelesen“ — nicht „nicht gelesen“ und nicht „kein Recht“.
import { describe, it, expect } from 'vitest'
import { sagen } from '../sagen.js'
describe('sagen: eine Quelle ist noch unterwegs', () => {
  it('sagt es mit ihrem Wort ; eine ausgefallene Quelle bleibt, wie sie war', () => {
    const aus = sagen([], [], null, null, [{ quelle: 'rest', name: 'Regeln und Kataloge', zustand: 'wird', grund: 'wird gelesen', gelesenAm: null }, { quelle: 'soll', name: 'Soll der Leitung', zustand: 'nicht_gelesen', grund: 'fehler', gelesenAm: null }])
    expect(aus).toEqual([{ was: 'Regeln und Kataloge', grund: 'wird gelesen' }, { was: 'Soll der Leitung' }])
  })
})
