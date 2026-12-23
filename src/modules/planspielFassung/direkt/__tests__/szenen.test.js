import { describe, it, expect } from 'vitest'
import { teil } from '../teile/szenen.js'
import { SZENARIEN } from '../../../planspiel1215/host/plan1222/simkern/szenarien.js'
import { spiele } from './_motorenwelt.js'
describe('direkt · szenen', () => {
  it('alle Szenarien der App sind da; ohne Wochenplan sagt jedes, warum es nicht spielt', async () => {
    const { K, schlecht } = await spiele([teil], { EIN: { stand: null, heute: '2027-01-05' } }); expect(schlecht).toEqual([]); expect(Object.keys(K.SZERG)).toEqual(Object.keys(SZENARIEN)); for (const x of Object.values(K.SZERG)) { expect(x.r.gelesen).toBe(false); expect(x.r.grund).toBeTruthy(); expect(x.r.schritte).toEqual([]) }
  })
})
