// Teil `einzel` : le même résultat que host/innen.js#innenLesen, lieu par lieu (la chaîne de l'hôte est la règle), avec une seule lecture des sources.
import { beforeEach, describe, expect, it, vi } from 'vitest'
const ruf = vi.hoisted(() => ({ n: 0, kaputt: false, wert: {} }))
vi.mock('../../../../lib/storage.js', async (orig) => ({ ...(await orig()), sGetStand: async (key, leer) => { ruf.n++; return ruf.kaputt ? { gefallen: true, wert: null } : { wert: ruf.wert[key] ?? leer } } }))
vi.mock('../../../../lib/schalterKarte.js', async (orig) => ({ ...(await orig()), schalterAn: () => true }))
import { innenLesen } from '../../../planspiel1215/host/innen.js'
import { basis, HEUTE } from '../../../planspiel1215/lesen/innen/modell1222/__tests__/_szene.js'
import { innenViele } from '../innenViele.js'
import { kontextNeu } from '../kontext.js'
import { teil, zuerst } from '../teile/einzel.js'

const ohneUhr = (x) => JSON.parse(JSON.stringify(x, (k, v) => (['gelesenAm', 'quellenAm', 'gelesen', 'seit'].includes(k) ? undefined : v)))
// comme en vrai : les états viennent de la lecture, pas de la scène
const roh = () => { const b = basis(); for (const k of ['bestaetigungen', 'durchfuehrung', 'lnStaende', 'lnDigital', 'sperren']) delete b[k]; return { ...b, katalog1217: true } }
const o = (quellen) => ({ profil: 'chefin', heute: HEUTE, quellen })
const K = (IQ) => { const k = kontextNeu({ jetzt: Date.parse(HEUTE + 'T09:00:00Z') }); k.werte.set('Q', {}); k.werte.set('IQ', IQ); return k }

describe('planspielFassung · direkt · einzel', () => {
  beforeEach(() => { ruf.n = 0; ruf.kaputt = false; ruf.wert = { 'state:conf': {}, 'state:conf2': {}, 'state:durchfuehrung': {}, 'state:ln': {} } })
  for (const domaene of ['baustelle', 'mitarbeiter']) for (const kaputt of [false, true]) {
    it(`${domaene}: gleich wie innenLesen, ${kaputt ? 'Lesungen gefallen' : 'alles gelesen'}`, async () => {
      ruf.kaputt = kaputt; const q = roh(), v = await innenViele(domaene, o(q)); let n = 0
      for (const x of q[domaene === 'baustelle' ? 'baustellen' : 'mitarbeiter']) for (const kw of [null, '2026-W50']) {
        const soll = await innenLesen({ domaene, ziel: x.id }, { ...o(q), kw }), ist = await v.lies(x.id, { kw })
        expect(soll.modell.modell1222, x.id).toBeTruthy(); expect(ohneUhr(ist), `${x.id} ${kw}`).toEqual(ohneUhr(soll)); n++
      }
      expect(n).toBeGreaterThan(2)
    }, 60000)
  }
  it('die Zahl der Lesungen hängt nicht von der Zahl der Orte ab', async () => {
    const q = roh(); await teil.rechne(K(q)); const a = ruf.n
    const mehr = { ...q, baustellen: [...q.baustellen, ...Array.from({ length: 20 }, (_, i) => ({ id: 'Erfunden ' + i, name: 'Erfunden ' + i }))] }; ruf.n = 0
    const r = await teil.rechne(K(mehr)); expect(a).toBeGreaterThan(0); expect(ruf.n).toBe(a)
    expect(Object.keys(r.EINZEL.bs)).toEqual(mehr.baustellen.map((b) => b.id)); expect(Object.values(r.EINZEL.bs).every((m) => m.achse)).toBe(true); expect(r.STAMM.mitarbeiter).toBe(mehr.mitarbeiter)
  }, 60000)
  it('eine gefallene Lesung heißt „nicht gelesen“, nie null oder 0', async () => {
    ruf.kaputt = true; const { EINZEL } = await teil.rechne(K(roh())); const m = Object.values(EINZEL.bs)[0]
    expect(JSON.stringify([m.nichtGelesen, m.hinweise, m.objekte])).toMatch(/nicht gelesen|bestaetigungen|durchfuehrung/i)
  }, 60000)
  it('ohne Stammdaten ist der Teil ein Fehler mit Grund, keine leere Stadt', async () => {
    await expect(teil.rechne(K({ mitarbeiter: [] }))).rejects.toThrow(/Baustellen: nicht gelesen/); await expect(teil.rechne(K({ baustellen: [] }))).rejects.toThrow(/Mitarbeiter: nicht gelesen/)
  })
  it('zuerst, was die Karte diese Woche zeigt', () => {
    const l = [{ id: 'a' }, { id: 'b' }, { id: 'c' }], s = [{ datum: '2026-12-21', baustelle: 'c' }, { datum: '2026-12-28', baustelle: 'b' }]
    expect(zuerst(l, s, '2026-12-21', 'baustelle').map((x) => x.id)).toEqual(['c', 'a', 'b']); expect(zuerst(l, null, '2026-12-21', 'baustelle')).toEqual(l)
  })
})
