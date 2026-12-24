import { describe, expect, it } from 'vitest'
import { RUHE_MARKE, RUHE_SCHALTER, ruheAn, ruheMarke } from '../ruheMarke.js'

const fenster = (m = new Map()) => ({ m, sessionStorage: { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) } })

describe('Die ruhige Stadt: der Schalter reist als Marke', () => {
  it('aus: keine Marke, auch eine alte geht weg', () => {
    const f = fenster(new Map([[RUHE_MARKE, '1']])); ruheMarke(f, () => false); expect(f.m.has(RUHE_MARKE)).toBe(false)
  })
  it('an: die Marke steht, und sie geht mit der Seite', () => {
    const f = fenster(), ab = ruheMarke(f, () => true); expect(f.m.get(RUHE_MARKE)).toBe('1'); ab(); expect(f.m.has(RUHE_MARKE)).toBe(false)
  })
  it('nur genau der eigene Schalter zählt, ein Fehler heißt aus', () => {
    expect(ruheAn((k) => k === RUHE_SCHALTER)).toBe(true); expect(ruheAn(() => 'an')).toBe(false); expect(ruheAn(() => { throw new Error('x') })).toBe(false)
  })
  it('ohne Ablage bleibt alles wie bisher', () => {
    expect(() => ruheMarke({ get sessionStorage() { throw new Error('gesperrt') } }, () => true)()).not.toThrow()
  })
})
