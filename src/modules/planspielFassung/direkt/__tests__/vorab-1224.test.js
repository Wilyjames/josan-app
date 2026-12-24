// Z1, 24.12.2026 — ⑦ les lectures d'avance partent avant le code du moteur (direkt/arbeiter/vorab.js). Ce que ce banc tient :
//  tout ce que vorab.js importe est dans le petit morceau VORAB (sinon il entraînerait le moteur, et l'avance serait perdue) ; rien ne part sans l'adresse, la carte
//  ou la session ; seulement des lectures, avec la carte d'identité du Worker ; et ce que le moteur demande ensuite ne repart pas.
import fs from 'node:fs'
import path from 'node:path'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { VORAB, NIE } from '../../../../../scripts/lib/worker-ohne-netz.mjs'

const WURZEL = path.resolve('src/modules/planspielFassung/direkt/arbeiter')
const NETZ = { url: 'https://x.supabase.co/rest/v1', key: 'oeffentlich' }, KARTE = { 'planspiel:probe': 'an' }
const SITZUNG = { access_token: 'probe', expires_at: 4102444800, user: { id: '00000000-0000-4000-8000-000000000001' } }
const start = (x = {}) => ({ profil: 'chefin', karte: KARTE, akteur: { rolle: 'chefin', drole: 'chefin' }, netz: NETZ, ...x })

it('jede Datei, die vorab.js mitbringt, liegt im kleinen Stück', () => {
  const offen = [path.join(WURZEL, 'vorab.js')], da = new Set(offen), nachgeladen = [], pakete = new Set()
  while (offen.length) {
    const f = offen.pop(), t = fs.readFileSync(f, 'utf8'); nachgeladen.push(...[...t.matchAll(/\bimport\(\s*['"]([^'"]+)/g)].map((m) => `${path.basename(f)} → ${m[1]}`))
    for (const m of t.matchAll(/^\s*(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|^\s*import\s*['"]([^'"]+)['"]/gm)) {
      const s = m[1] || m[2]; if (!s.startsWith('.')) { pakete.add(s); continue }
      const z = path.resolve(path.dirname(f), s); expect(fs.existsSync(z), `${f} → ${s}`).toBe(true); if (!da.has(z)) { da.add(z); offen.push(z) }
    }
  }
  expect(nachgeladen.sort()).toEqual(['rechte.js → ./lauf.js', 'refusVorab1218.js → ../supabase.js'])   // erst in einem Durchgang, oder wenn jemand nach einem Faden fragt : im Voraus tut das niemand
  const zugang = /arbeiter\/zugang\.js$/   // im Eingang des Workers, mit ihm schon da
  expect([...da].filter((f) => !zugang.test(f) && !VORAB.test(f)).map((f) => path.relative(WURZEL, f))).toEqual([])
  expect([...pakete]).toEqual(['@supabase/supabase-js']); expect([...da].some((f) => NIE.test(f))).toBe(false); expect(da.size).toBeGreaterThan(12)
})

describe('was vor dem Code des Motors losgeht', () => {
  let M, K, Z, rufe, alt
  beforeEach(async () => {
    vi.resetModules(); rufe = []; alt = globalThis.fetch
    globalThis.fetch = vi.fn(async (u, i = {}) => { rufe.push({ u: String(u), m: i.method || 'GET', h: new Headers(i.headers), b: i.body || '' }); return new Response('[]', { status: 200, headers: { 'content-type': 'application/json' } }) })
    M = await import('../arbeiter/vorab.js'); K = await import('../arbeiter/klient.js'); Z = await import('../arbeiter/zugang.js'); Z.sitzungSetzen(SITZUNG); Z.fragenSetzen(async () => null)
  })
  afterEach(() => { globalThis.fetch = alt })
  const ruhe = async () => { let n = -1; while (n !== rufe.length) { n = rufe.length; await new Promise((ok) => setTimeout(ok, 60)) } }

  it('ohne Adresse, ohne Karte, abgeschaltet oder ohne Sitzung: nichts, und motor.js fragt selbst', async () => {
    const { AUS_SCHALTER } = await import('../arbeiter/vorrat.js')
    for (const x of [{ netz: null }, { netz: { url: '', key: 'k' } }, { netz: { url: NETZ.url } }, { karte: null }, { karte: {} }, { karte: { [AUS_SCHALTER]: 'an' } }]) expect(await M.vorabStarten(start(x)), JSON.stringify(x)).toBe(false)
    Z.sitzungSetzen(null); expect(await M.vorabStarten(start())).toBe(false); await ruhe(); expect(rufe).toEqual([])
  })
  it('eine Rolle, für die die Liste nicht aufgenommen ist, holt nichts im Voraus', async () => {
    expect(M.vorabRufe('monteur', false)).toEqual([]); expect(await M.vorabStarten(start({ profil: 'monteur', akteur: { drole: 'monteur' } }))).toBe(false); await ruhe(); expect(rufe).toEqual([])
  })
  it('sonst: nur Lesungen, an die eigene Adresse, mit Ausweis und Sitzung', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { BUENDEL_RUF } = await import('../arbeiter/buendel.js'); expect(await M.vorabStarten(start())).toBe(true); await ruhe(); expect(rufe.length).toBeGreaterThan(20)
    for (const r of rufe) { expect(r.u, r.u).toMatch(/^https:\/\/x\.supabase\.co\/(rest\/v1\/|functions\/v1\/admin-accounts$)/); const paket = r.u.endsWith('/' + BUENDEL_RUF) ? JSON.parse(r.b).p_rufe.map((x) => `https://x.supabase.co/rest/v1/rpc/${x.f}`) : [r.u]   // ein Paket kleiner Lesungen : jede einzeln geprüft
      expect(paket.length).toBeGreaterThan(0); for (const u of paket) expect(K.istLesen(u, r.m, r.b), u).toBe(true); expect([r.h.get('apikey'), r.h.get('authorization'), r.h.get('x-client-info')]).toEqual(['oeffentlich', 'Bearer probe', K.WER_FRAGT]) }
    expect(warn.mock.calls.filter(([t]) => /nur Lesen/.test(String(t)))).toEqual([]); warn.mockRestore()
  })
  it('hat die Seite die Rechte vom Server, fragt sie hier niemand', async () => {
    const zeilen = [{ role: 'chefin', perm: 'planung', allowed: true }], katalog = [{ perm: 'planung' }]
    await M.vorabStarten(start({ rechte: { vomServer: true, zeilen, katalog } })); await ruhe(); expect(rufe.filter((r) => /\/(role_permissions|rechte_katalog)\?/.test(r.u))).toEqual([])
  })
  it('der Klient der App nimmt denselben Speicher: was schon unterwegs ist, geht nicht zweimal', async () => {
    expect(await M.vorabStarten(start())).toBe(true); const V = K.VORRAT.dieser
    const appFetch = vi.fn((u, i) => globalThis.fetch(u, i)), sb = K.createClient('https://x.supabase.co', 'oeffentlich', { global: { fetch: appFetch } }); expect(K.VORRAT.dieser).toBe(V)
    const { RUFE } = await import('../arbeiter/vorrat.gen.js'), { einsetzen } = await import('../arbeiter/vorratDatum.js'), { berlin } = await import('../kontext.js'), heute = berlin(Date.now()).tag
    V.beginn(); await ruhe(); const vorher = rufe.length, liste = M.vorabRufe('chefin', false).filter(([m, , , a]) => m === 'GET' && !a).slice(0, 12); expect(RUFE.length).toBeGreaterThan(liste.length); expect(liste.length).toBeGreaterThan(3)
    for (const [m, p] of liste) expect((await sb.rest.fetch('https://x.supabase.co' + einsetzen(p, heute, 'chefin'), { method: m, headers: {} })).status).toBe(200)
    await ruhe(); expect(rufe.length).toBe(vorher); V.ende()
    await sb.rest.fetch('https://x.supabase.co/rest/v1/neu?select=x', { method: 'GET', headers: {} }); expect(appFetch).toHaveBeenCalled()   // ab jetzt durch das fetch der App
  })
})
