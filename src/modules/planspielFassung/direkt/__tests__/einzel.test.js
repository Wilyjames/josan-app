// Teil `einzel` : le même résultat que host/innen.js#innenLesen, lieu par lieu (la chaîne de l'hôte est la règle), avec une seule lecture des sources.
import { beforeEach, describe, expect, it, vi } from 'vitest'
const ruf = vi.hoisted(() => ({ n: 0, kaputt: false, wert: {} }))
vi.mock('../../../../lib/storage.js', async (orig) => ({ ...(await orig()), sGetStand: async (key, leer) => { ruf.n++; return ruf.kaputt ? { gefallen: true, wert: null } : { wert: ruf.wert[key] ?? leer } } }))
vi.mock('../../../../lib/schalterKarte.js', async (orig) => ({ ...(await orig()), schalterAn: () => true }))
const gesehen = vi.hoisted(() => [])
vi.mock('../../../planspiel1215/lesen/innen/modell1222/domaenen/mitarbeiter.js', async (orig) => { const m = await orig(); return { ...m, modell: (o) => { gesehen.push(o); return m.modell(o) } } })
import { innenLesen } from '../../../planspiel1215/host/innen.js'
import { basis, HEUTE } from '../../../planspiel1215/lesen/innen/modell1222/__tests__/_szene.js'
import { innenViele } from '../innenViele.js'
import { kontextNeu } from '../kontext.js'
import { halten, offenLassen, teil, zuerst } from '../teile/einzel.js'
import { lochIn } from '../hilfe/luecke.js'

const ohneUhr = (x) => JSON.parse(JSON.stringify(x, (k, v) => (['gelesenAm', 'quellenAm', 'gelesen', 'seit'].includes(k) ? undefined : v)))
// la nouvelle ville ne redit pas une phrase nue « Signale: nicht gelesen. » (haus.js, ohneGrundWeg) : c'est la SEULE différence permise avec l'hôte
const NACKT = /^[^:.]+: nicht gelesen\.$/, ohneNackt = (r) => ({ ...r, modell: { ...r.modell, modell1222: { ...r.modell.modell1222, hinweise: r.modell.modell1222.hinweise.filter((t) => !NACKT.test(t)) } } })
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
        expect(soll.modell.modell1222, x.id).toBeTruthy(); expect(ohneUhr(ist), `${x.id} ${kw}`).toEqual(ohneUhr(ohneNackt(soll))); n++
      }
      expect(n).toBeGreaterThan(2)
    }, 60000)
  }
  it('die Zahl der Lesungen hängt nicht von der Zahl der Orte ab', async () => {
    ruf.wert['state:antraege'] = []   // gelesen und leer: eine nicht gelesene Quelle wird je Domäne neu versucht, das zählt hier nicht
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
  it('eine Quelle fällt beim ersten Öffnen: nur ihre Seite sagt „nicht gelesen“, mit ihren Räumen und ohne eine einzige Zahl; die andere bleibt frisch', () => {
    const achse = { stufen: [{ id: 'a', name: 'A' }] }, aus = { bs: { x: { achse, objekte: [1] } }, ma: { m0: { achse, objekte: [1] }, m1: { fehler: 'x' } } }
    const n = offenLassen({ keys: ['state:msgs'], aus }); expect(Object.keys(n)).toEqual(['luecke', 'ma']); expect(n.ma).toEqual({ m0: { fehler: 'Nachrichten: nicht gelesen', raeume: achse }, m1: { fehler: 'Nachrichten: nicht gelesen', raeume: achse } })
    expect(n.luecke).toEqual({ ma: { fehlt: ['Nachrichten'], seit: null } }); expect(lochIn({ ...aus, ...n })).toEqual(['Nachrichten'])
    const { heute } = kontextNeu({ jetzt: Date.parse(HEUTE + 'T09:00:00Z') }); expect(halten({ keys: ['state:msgs'], davor: { wert: { ...aus, ...n }, gelesen: Date.parse(HEUTE + 'T09:00:00Z') }, heute })).toBe(null)   // beim nächsten Durchgang ist „nicht gelesen“ kein guter Stand von vorhin
  })
  it('zuerst, was die Karte diese Woche zeigt', () => {
    const l = [{ id: 'a' }, { id: 'b' }, { id: 'c' }], s = [{ datum: '2026-12-21', baustelle: 'c' }, { datum: '2026-12-28', baustelle: 'b' }]
    expect(zuerst(l, s, '2026-12-21', 'baustelle').map((x) => x.id)).toEqual(['c', 'a', 'b']); expect(zuerst(l, null, '2026-12-21', 'baustelle')).toEqual(l)
  })
  it('folgt der Uhr der Lesung, nicht der Uhr des Geräts, und rechnet neu, wenn nur die Zeit vergeht', async () => {
    expect(teil.tabellen).toContain('uhr'); gesehen.length = 0; const k = kontextNeu({ jetzt: Date.parse(HEUTE + 'T05:07:00Z') }); k.werte.set('Q', {}); k.werte.set('IQ', roh()); await teil.rechne(k)
    expect(gesehen.length).toBeGreaterThan(10); expect(new Set(gesehen.map((x) => `${x.heute} ${x.uhr}`))).toEqual(new Set([`${HEUTE} 06:07`])); expect(new Set(Object.values(gesehen[0].gelesen.quellenAm))).toEqual(new Set([HEUTE + 'T05:07:00.000Z']))
  }, 60000)
})
