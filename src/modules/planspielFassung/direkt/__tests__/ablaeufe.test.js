// Les Abläufe en cours : le Teil passe Q à l'app telle quelle et ne transforme jamais une lecture manquée en liste vide.
import { describe, it, expect, vi } from 'vitest'
import { laufen, teilFehler } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { teil } from '../teile/ablaeufe.js'
const lesen = vi.hoisted(() => ({ messung: vi.fn(), liste: vi.fn() }))
vi.mock('../../../tagesbericht/netzVorschlaege.js', async (echt) => ({ ...(await echt()), messungRepository: { lesen: lesen.messung } }))
vi.mock('../../../../lib/ketten/repository.js', async (echt) => ({ ...(await echt()), kettenRepository: { liste: lesen.liste } }))
const passen = async (Q, profil = 'chefin') => { const K = kontextNeu({ jetzt: Date.UTC(2027, 0, 1, 9), profil }); K.werte.set('Q', Q); const r = await laufen(K, [{ name: 'q', braucht: [], liefert: ['Q'], tabellen: [], rechne: async () => ({ Q }) }, teil]); return { K, r } }

describe('planspielFassung · direkt · ablaeufe', () => {
  it('hat die Form des Vertrags', () => expect(teilFehler(teil)).toEqual([]))
  it('leere Welt, erster Januar: 53 Modelle, und nichts bricht', async () => {
    lesen.messung.mockResolvedValue(null); lesen.liste.mockResolvedValue([])
    const { K, r } = await passen({}); expect(r.bericht.at(-1)).toMatchObject({ name: 'ablaeufe', zustand: 'fertig' }); expect(K.werte.get('ABL').modelle.length).toBe(53)
  })
  it('nicht gelesene Vorgänge bleiben null, keine leere Liste', async () => {
    lesen.messung.mockRejectedValue(new Error('weg')); lesen.liste.mockRejectedValue(new Error('weg'))
    const { K } = await passen({ ketten: null }); expect(K.werte.get('EXTRA')).toEqual({ messung: null, kettenDossiers: null }); expect(K.werte.get('ABL').punkte).toBeNull()
  })
  it('die Messung wird nur für die Leitung gelesen', async () => {
    lesen.messung.mockClear(); lesen.liste.mockResolvedValue([]); await passen({}, 'mitarbeiter'); expect(lesen.messung).not.toHaveBeenCalled()
  })
})
