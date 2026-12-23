import { describe, it, expect } from 'vitest'
import { teil, rechnungenZahl } from '../teile/motorenlesen.js'
import { spiele } from './_motorenwelt.js'
const sb = (antwort) => { const rufe = []; return { rufe, rpc: async (n) => { rufe.push(n); return antwort[n] || { data: null, error: { message: 'fehlt' } } } } }
describe('direkt · motorenlesen', () => {
  it('eine einzige Lesung, wenn die Funktion da ist', async () => {
    const s = sb({ planspiel_motoren_lesen_1223: { data: { auftraege: [], regler: [], geloest: { zahl: 0 }, entscheidungen: 0, kette: [], selbst: [] }, error: null } }), { K } = await spiele([teil], {}, { sb: s }); expect(s.rufe).toEqual(['planspiel_motoren_lesen_1223']); expect(K.MOTLES).toMatchObject({ auftraege: [], entscheidungen: 0, grund: null })
  })
  it('ohne sie: die Stunden über die alte Lesung, der Rest „nicht gelesen“ (null, nicht leer)', async () => {
    const { K } = await spiele([teil], {}, { sb: sb({ zwilling_kette_woche_lesen: { data: { zeilen: [{ montag: '2027-01-04', glied: 1, stunden: 1 }] }, error: null } }) }); expect(K.MOTLES).toMatchObject({ auftraege: null, regler: null, geloest: null, selbst: null, grund: 'fehlt' }); expect(K.MOTLES.kette).toHaveLength(1)
    expect((await spiele([teil], {}, { sb: sb({}) })).K.MOTLES.kette).toBe(null)
  })
  it('zählt jede Rechnung einmal, ohne die stornierten, und nur mit dem Recht auf Beträge', async () => {
    const g = { rows: [{ nr: 'R1' }, { nr: 'R1' }, { nr: 'R2', status: 'storniert' }, { nr: 'R3', status: 'offen' }] }; expect(rechnungenZahl(g)).toBe(2); expect(rechnungenZahl({ rows: [] })).toBe(0); expect(rechnungenZahl(null)).toBe(null)
    const o = { sb: sb({}), rechnungen: g, index: ['a'] }; expect((await spiele([teil], {}, o)).K.MOTLES).toMatchObject({ rechnungen: 2, index: ['a'] }); expect((await spiele([teil], {}, { ...o, profil: 'teamleiter' })).K.MOTLES.rechnungen).toBe(null)
  })
})
