// K10 · 23.12.2026 — kosten zählt nach den Zusagen und liest sie selbst: nicht gelesen → kein Betrag; eine App ohne Plan ist keine Panne. Erfundene Daten.
import { describe, it, expect, vi } from 'vitest'
const M = vi.hoisted(() => ({ kv: { 'app:stammdaten': { mitarbeiter: [] }, 'state:projekte': [] }, tor: null, wochen: null, panne: null }))
vi.mock('../../../statistik/baustellenKosten1222.js', () => ({ schluesselLesen: async (k, leer) => structuredClone(M.kv[k] ?? leer), oder: async (f) => { try { return (await f()) ?? null } catch { return null } } }))
vi.mock('../../../unterkunft/repository.js', () => ({ UNTERKUNFT_ENTSCHEIDUNG_KEY: 'state:unterkunft_entscheidungen', unterkunftEntscheidungRegelnRepository: { lesen: async () => ({ wegToleranzProzent: 5 }) } }))
vi.mock('../../../planspiel1215/host/wirtschaftLesen1222.js', () => ({ wirtschaftLesen: async () => ({ bild: { projekte: [], quellen: {}, wochenFehlen: 0 } }) }))
vi.mock('../teile/woche.js', () => ({ torLaden: async () => { if (M.tor) throw new Error(M.tor) } }))
vi.mock('../../../../data/repositories/planung.js', () => ({ planungRepository: { listWeeks: async () => M.wochen }, kvPanneFuer: () => M.panne }))
const { teil } = await import('../teile/kosten.js')
const passage = () => { const m = new Map(); return teil.rechne({ profil: 'chefin', heute: '2026-12-23', einmal: (k, f) => { if (!m.has(k)) m.set(k, f()); return m.get(k) } }) }

describe('planspielFassung · direkt · kosten und die Zusagen', () => {
  it('Zusagen nicht gelesen: kein Betrag, der Grund steht da', async () => { Object.assign(M, { tor: 'Bestätigungen nicht gelesen', wochen: ['21.12-27.12.26'], panne: null }); await expect(passage()).rejects.toThrow('Bestätigungen nicht gelesen') })
  it('Liste der Wochen gefallen: eine Panne', async () => { Object.assign(M, { tor: 'Wochen des Plans nicht gelesen', wochen: null, panne: new Error('503') }); await expect(passage()).rejects.toThrow('Wochen des Plans nicht gelesen') })
  it('noch kein Wochenplan in der App: keine Panne', async () => { Object.assign(M, { tor: 'Wochen des Plans nicht gelesen', wochen: null, panne: null }); expect((await passage()).KOSTENWELT.vertrag).toEqual([]) })
  it('hängt an den Zusagen', () => { expect(teil.schluessel).toEqual(expect.arrayContaining(['state:conf', 'state:conf2', 'state:wa'])) })
})
