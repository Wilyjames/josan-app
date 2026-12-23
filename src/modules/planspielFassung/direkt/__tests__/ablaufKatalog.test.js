import { describe, it, expect } from 'vitest'
import { teilFehler } from '../lauf.js'
import { teil } from '../teile/ablaufKatalog.js'
describe('planspielFassung · direkt · ablaufKatalog', () => {
  it('liefert genau, was es verspricht: Katalog, Signale, Plan', async () => {
    expect(teilFehler(teil)).toEqual([]); const w = await teil.rechne(); expect(Object.keys(w).sort()).toEqual([...teil.liefert].sort())
    expect(w.KH.ablaeufe.length).toBeGreaterThanOrEqual(700); expect(new Set(w.KH.ablaeufe.map((a) => a.id)).size).toBe(w.KH.ablaeufe.length)
  })
})
