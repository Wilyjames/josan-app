// Teil `eingang` : l'état de l'app à la minute de la lecture ; pas lu = dit. L'égalité avec l'origine : scripts/planspiel-direkt-1223/gleich-stunde.mjs.
import { describe, it, expect } from 'vitest'
import { teil } from '../teile/eingang.js'
import { teilFehler } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
const mit = (stand, jetzt = Date.UTC(2027, 0, 1, 23, 30)) => { const K = kontextNeu({ jetzt }); K.werte.set('AS', { appStand: () => stand }); return K }
describe('planspielFassung · direkt · eingang', () => {
  it('Form des Vertrags', () => { expect(teilFehler(teil)).toEqual([]) })
  it('Tag und Minute kommen aus der Lesung (Berlin)', async () => { const K = mit({ weeks: [] }), r = await teil.rechne(K); expect(r.EIN.heute).toBe('2027-01-02'); expect(r.EIN.heute).toBe(K.heute); expect(r.EIN.jetzt).toBe(Math.floor(K.jetzt / 60000)); expect(Object.keys(r).sort()).toEqual([...teil.liefert].sort()) })
  it('leerer Plan: die Motoren sagen es selbst; kein Plan: der Teil scheitert laut', async () => {
    const r = await teil.rechne(mit({ weeks: [] })); for (const x of [r.VORSCHLAG, r.HEUTEROT, r.ZIELE]) { expect(x.gelesen).toBe(false); expect(x.grund).toMatch(/nicht gelesen/) }
    for (const s of [null, { weeks: null }]) await expect(teil.rechne(mit(s))).rejects.toThrow('Wochenplan nicht gelesen')
  })
})
