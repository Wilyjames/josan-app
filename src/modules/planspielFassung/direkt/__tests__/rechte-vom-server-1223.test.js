// K7 (23.12.2026) : die Rechte-Tabelle der Seite im Worker des Planspiels (Schlüssel zwilling:rechte_geliehen_1223). Echtes motor.js und lib/rechte.js ; falsch sind Client und antrieb.
import { describe, it, expect, vi, beforeEach } from 'vitest'
const W = vi.hoisted(() => ({ gelesen: [], recht: 'a.neu' }))
vi.mock('../../../../supabase.js', () => {
  const von = (t) => { const q = new Proxy({}, { get: (_x, k) => (k === 'then' ? (ok) => { W.gelesen.push(t); ok({ data: t === 'role_permissions' ? [{ rolle: 'verwaltung', permission: W.recht }] : t === 'rechte_katalog' ? [{ recht: W.recht }] : [], error: null }) } : () => q) }); return q }
  return { supabase: { from: von, rest: { url: 'http://banc/rest/v1', fetch: async () => new Response('[]') } } }
})
vi.mock('../../host/antrieb.js', () => ({ antriebNeu: () => ({ tabellen: async () => [], wecken: async () => {} }) }))
import { motorStarten, ohneRechte } from '../arbeiter/motor.js'
import { VORRAT } from '../arbeiter/klient.js'
import { RUFE } from '../arbeiter/vorrat.gen.js'
import { rechteFuerMotor } from '../../host/leihe.js'
import { liveRollen, rechteRoh, setRechteKatalog, setRechteZeilen } from '../../../../lib/rechteSpeicher.js'

const T = { zeilen: [{ rolle: 'verwaltung', permission: 'a.lesen' }, { rolle: 'qm', permission: 'b.lesen' }], katalog: ['a.lesen', 'b.lesen'] }
let vorab = []
const start = (rechte) => motorStarten({ profil: 'chefin', karte: {}, akteur: { drole: 'chefin' }, geliehen: null, rechte, fragen: async () => false, senden() {} })
const rechtePfade = () => vorab.filter((p) => /role_permissions\?|rechte_katalog\?/.test(p))
beforeEach(() => { W.gelesen.length = 0; W.recht = 'a.neu'; vorab = []; setRechteKatalog(null); setRechteZeilen([]); VORRAT.dieser = { vorholen: async ({ rufe }) => { vorab = rufe.map((r) => r[1]) } }; if (!globalThis.localStorage) globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 } })

describe('die Tabelle der Seite, eben ganz vom Server gelesen', () => {
  it('gilt im Worker : er liest sie nicht, auch nicht im Voraus ; alles andere geht wie bisher hinaus', async () => {
    const m = await start(rechteFuerMotor(T)); await m.nachricht({ art: 'wecken' })
    expect(W.gelesen).toEqual([]); expect(rechtePfade()).toEqual([]); expect(liveRollen('a.lesen')).toEqual(['verwaltung'])
    expect(RUFE.length - ohneRechte(RUFE).length).toBe(3); const ohne = vorab; await start(null); expect(vorab.filter((p) => !ohne.includes(p))).toEqual(rechtePfade()); expect(rechtePfade()).toHaveLength(3)
  })
  it('ändert jemand ein Recht, liest er neu am Server, auch wenn das schon beim ersten Wecken dabei ist', async () => {
    const m = await start(rechteFuerMotor(T)); await m.nachricht({ art: 'wecken', tabellen: ['role_permissions'] })
    expect(new Set(W.gelesen)).toEqual(new Set(['role_permissions', 'rechte_katalog'])); expect(rechteRoh().katalog).toEqual(['a.neu'])
  })
  it('ein zweites volles Wecken liest wie bisher neu', async () => { const m = await start(rechteFuerMotor(T)); await m.nachricht({ art: 'wecken' }); await m.nachricht({ art: 'wecken' }); expect(W.gelesen).toContain('role_permissions') })
})
describe('sonst wie bisher', () => {
  it('ohne sie : was die Seite kennt, dient dem Anfang, und die drei Anfragen gehen hinaus', async () => {
    setRechteKatalog(T.katalog); setRechteZeilen(T.zeilen); const l = rechteFuerMotor(null); expect(l.vomServer).toBeUndefined(); expect(l.zeilen).toHaveLength(2)
    await start(l); expect(rechtePfade()).toHaveLength(3)
  })
  it('unvollständig : er liest selbst', async () => { await start({ zeilen: [], katalog: null, vomServer: true }); expect(W.gelesen).toContain('role_permissions'); expect(rechtePfade()).toHaveLength(3) })
})
