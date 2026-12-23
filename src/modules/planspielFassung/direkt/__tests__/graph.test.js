// Teil « graph » : jour et semaine viennent du passage ; une lecture tombée est dite ; une réponse nouvelle est relue à chaque passage. Monde inventé.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { readFileSync } from 'node:fs'
const w = vi.hoisted(() => ({ conf2: {}, wa: {}, gefallen: null, listen: [], file: null }))
vi.mock('../../../../lib/storage.js', async (o) => ({ ...(await o()), sGetStand: async (k) => (w.gefallen && w.gefallen.test(k) ? { wert: { alt: 1 }, gefallen: 'netz' } : { wert: k === 'state:conf2' ? w.conf2 : k === 'state:wa' ? w.wa : null, gefallen: null }), sGet: async (k, fb) => fb }))
vi.mock('../../../bestaetigung/repository.js', async () => { const { setBestaetigungsTor } = await import('../../../../lib/woche.js'); return { bestaetigungRepository: { list: async (tag) => { w.listen.push([tag, w.conf2]); setBestaetigungsTor({ conf: {}, conf2: w.conf2 }) } } } })
vi.mock('../../../zwillingZustand/laden.js', () => ({ zustandNeuLesen: async () => w.file }))
const z = vi.hoisted(() => ({ rufe: 0, porten: null, stand: { weeks: [], fuhrpark: { fahrzeuge: [] }, material: { inventar: [] }, unterkuenfte: [] } }))
vi.mock('../../../../lib/v2Zufuhr.js', () => ({ v2ZusatzLaden: async (o) => { z.rufe += 1; z.opt = o } }))
vi.mock('../../../v2/anschluss/appStand.js', async (o) => ({ ...(await o()), appStand: () => z.stand }))
vi.mock('../../../planspiel1215/host/plan1222/dinge/laden.js', async (o) => { const m = await o(); return { ...m, dingeLaden: (a, p) => { z.porten = p; return m.dingeLaden(a, p) } } })
import { teil, frisch, wochenTag } from '../teile/graph.js'
import { kontextNeu } from '../kontext.js'
import { laufen } from '../lauf.js'

const Q = { leitstand: null, soll: null }
const lauf = async (jetzt, q = Q) => { const K = kontextNeu({ jetzt }); K.werte.set('Q', q); K.werte.set('AS', {}); const { bericht } = await laufen(K, [{ name: 'vor', braucht: [], liefert: ['Q', 'AS'], tabellen: [], rechne: async () => ({ Q: q, AS: {} }) }, teil]); return { K, e: bericht[1] } }

describe('Teil graph', () => {
  beforeEach(() => { Object.assign(w, { conf2: {}, wa: {}, gefallen: null, listen: [], file: { fakten: [], ich: [], gelesenAm: null } }) })
  it('nimmt Tag, Montag und Uhr aus dem Durchgang, auch über den Jahreswechsel', async () => {
    const { K, e } = await lauf(Date.UTC(2027, 0, 1, 9)); expect(e).toMatchObject({ zustand: 'fertig' })
    expect([K.HEUTE, K.MONTAG, K.JETZT.getTime()]).toEqual(['2027-01-01', '2026-12-28', Date.UTC(2027, 0, 1, 9)]); expect(K.APP).toMatchObject({ _heute: '2027-01-01', _profil: 'chefin' })
    expect(readFileSync(new URL('../teile/graph.js', import.meta.url), 'utf8')).not.toMatch(/20\d\d-\d\d|KW \d/)
  })
  it('ohne Wochenplan: „nicht gelesen“, kein Nullwert, und das Graph-Gerüst ist trotzdem da', async () => {
    const { K } = await lauf(Date.UTC(2026, 5, 3, 9)); expect(K.STUNDE.nichtGelesen.map((x) => x.quelle)).toContain('Wochenplan'); expect(K.STUNDE.summe.stunden).toBe(null); expect(K.GRAPH.dinge).toBeInstanceOf(Map)
  })
  it('liest die Antworten bei jedem Durchgang neu', async () => {
    await lauf(Date.UTC(2026, 5, 3, 9)); const neu = { x: { schichten: {} } }; w.conf2 = neu; const { K } = await lauf(Date.UTC(2026, 5, 3, 10)); expect(w.listen).toHaveLength(2); expect(w.listen[1][1]).toBe(neu); expect(K.CONF2).toBe(neu)
  })
  it('fällt die Lesung der Antworten aus, gilt die alte Kopie des Geräts nicht: null und „Bestätigungen nicht gelesen“', async () => {
    w.gefallen = /conf2/; const { K } = await lauf(Date.UTC(2026, 5, 3, 9), { leitstand: { weeks: [] } }); expect(K.CONF2).toBe(null); expect(w.listen).toEqual([]); expect(K.STUNDE.nichtGelesen[0].text).toBe('Bestätigungen nicht gelesen')
  })
  it('Fahrzeuge, Material und Unterkünfte werden bei jedem Durchgang gelesen; eine ausgefallene Quelle fehlt nur in unserer Kopie', async () => {
    z.rufe = 0; await lauf(Date.UTC(2026, 5, 3, 9)); expect(z.rufe).toBe(1); expect(z.opt.sofort).toBe(true); expect(z.porten.appStand()).toBe(z.stand)
    w.gefallen = /fuhrpark/; await lauf(Date.UTC(2026, 5, 3, 10)); expect(z.rufe).toBe(2); expect(z.porten.appStand()).toMatchObject({ fuhrpark: null, material: z.stand.material, unterkuenfte: [] }); expect(z.stand.fuhrpark).toEqual({ fahrzeuge: [] })
  })
  it('die Helfer', async () => {
    expect(await frisch({ sGetStand: async () => { throw new Error('x') } }, 'k')).toEqual({ da: false, wert: null }); expect(await frisch({ sGetStand: async () => ({ wert: null, gefallen: null }) }, 'k')).toEqual({ da: true, wert: null })
    expect(wochenTag([{ tag: 'a', m: '2026-01-05' }, { tag: 'b', m: '2026-01-12' }], '2026-01-12', (x) => x.m)).toBe('b'); expect(wochenTag(null, '2026-01-12', () => '')).toBe(null)
  })
})
