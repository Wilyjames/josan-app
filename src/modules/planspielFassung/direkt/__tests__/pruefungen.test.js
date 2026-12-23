// Teil `pruefungen` (m1.js). L'égalité avec l'origine : scripts/planspiel-direkt-1223/gleich-optimum.mjs.
import { describe, it, expect } from 'vitest'
import { teil } from '../teile/pruefungen.js'
import { teilFehler } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { voll } from '../../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js'
const mit = (stand) => { const K = kontextNeu({ jetzt: Date.UTC(2026, 11, 21, 9) }); K.werte.set('AS', { appStand: () => stand }); return K }
describe('planspielFassung · direkt · pruefungen', () => {
  it('Form des Vertrags', () => expect(teilFehler(teil)).toEqual([]))
  it('gelesene Woche: die drei Rechnungen antworten, die Nacht liegt in dieser Woche oder später', async () => {
    const r = await teil.rechne(mit(voll())); expect(Object.keys(r).sort()).toEqual([...teil.liefert].sort())
    expect([r.ZIEL.gelesen, r.FRAG.gelesen, r.KRISE.gelesen]).toEqual([true, true, true]); expect(r.FRAG.geprueft).toBeGreaterThan(0)
  })
  it('kein Plan: der Teil scheitert laut; ein kaputter Plan: jede Rechnung sagt es selbst, nie eine 0', async () => {
    for (const s of [null, {}, { weeks: null }]) await expect(teil.rechne(mit(s))).rejects.toThrow('Wochenplan nicht gelesen')
    const r = await teil.rechne(mit({ weeks: [] })); for (const n of ['ZIEL', 'FRAG', 'KRISE']) { expect(r[n].gelesen).toBe(false); expect(r[n].grund).toBeTruthy(); expect(r[n].geprueft).toBeUndefined() }
  })
})
