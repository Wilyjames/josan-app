// K10 · 23.12.2026 — folgen : une lecture tombée ne fait ni « 0 Vorgänge » ni des absents inventés. Données inventées.
import { describe, expect, it } from 'vitest'
import { teil } from '../teile/folgen.js'

const K = (stand) => ({ AS: { appStand: () => stand }, jetzt: Date.UTC(2027, 0, 5, 9), profil: 'chefin' })
describe('direkt · folgen', () => {
  it('ohne Stammdaten oder Abwesenheiten kein Vorgang, und der Grund steht da', async () => {
    await expect(teil.rechne(K({ weeks: [], sd: null, antraege: [] }))).rejects.toThrow('Stammdaten: nicht gelesen')
    await expect(teil.rechne(K({ weeks: [], sd: {}, antraege: null }))).rejects.toThrow('Abwesenheiten: nicht gelesen')
    await expect(teil.rechne(K(null))).rejects.toThrow('Stammdaten, Abwesenheiten: nicht gelesen')
  })
  it('die Uhr ruft ihn: Fristen und offene Stunden ändern sich mit ihr', () => { expect(teil.tabellen).toContain('uhr') })
})
