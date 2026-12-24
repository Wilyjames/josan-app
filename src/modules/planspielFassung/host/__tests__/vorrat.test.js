import { nurOffene } from '../../direkt/arbeiter/vorratTor.js'
// C2-PLAN-BILD · 23.12.2026 — die Lesungen eines Durchgangs, zusammengelegt: weniger Anfragen, dieselben Antworten, dieselben Fehler.
import { describe, it, expect, vi } from 'vitest'
import { vorratNeu, zeilenFrage, ALT_MS } from '../../direkt/arbeiter/vorrat.js'
import { einsetzen, muster } from '../../direkt/arbeiter/vorratDatum.js'
import { RUFE } from '../../direkt/arbeiter/vorrat.gen.js'
import { BUENDEL, BUENDEL_RUF, buendelNeu } from '../../direkt/arbeiter/buendel.js'
import { istLesen } from '../../direkt/arbeiter/klient.js'

const B = 'https://x.supabase.co/rest/v1/', DB = () => ({ 'state:a': { value: '{"a":1}', version: 3 }, 'state:b': { value: '"b"', version: 5 }, 'state:leer': { value: null, version: 1 }, 'plan:week:21.12-27.12.26': { value: '{}', version: 9 } })
/** Ein kleiner Server: app_state und die Tür, wie PostgREST sie beantwortet. */
function server(db = DB()) {
  const rufe = [], W = { rufe, db, weg: null, verz: 1 }
  W.hole = vi.fn(async (u, o = {}) => {
    const url = new URL(u), m = o.method || 'GET'; rufe.push(`${m} ${decodeURIComponent(url.pathname + url.search)} ${o.body || ''}`); await new Promise((r) => setTimeout(r, W.verz)); if (o.signal && o.signal.aborted) throw o.signal.reason
    if (W.weg && W.weg.test(decodeURIComponent(u) + (o.body || ''))) return new Response('{"message":"Störung"}', { status: 503 }); const j = (x, s = 200) => new Response(JSON.stringify(x), { status: s, headers: { 'content-type': 'application/json' } })
    if (url.pathname.endsWith('/app_state')) {
      const q = Object.fromEntries(url.searchParams), k = q.key.startsWith('eq.') ? [q.key.slice(3)] : q.key.slice(4, -1).split(',').map((x) => x.replace(/^"|"$/g, ''))
      return j(k.filter((x) => db[x] && (!q.version || db[x].version !== +q.version.slice(4)) && (!q.value || db[x].value !== null)).sort().map((x) => Object.fromEntries(q.select.split(',').map((s) => [s, s === 'key' ? x : db[x][s] ?? null]))))
    }
    const t = /rpc\/kv_tabellen_lesen(_versioniert)?$/.exec(url.pathname); if (t) { const b = JSON.parse(o.body); return j(b.p_keys.filter((k) => k !== 'state:unbekannt').map((k, i) => { const z = db[k]; return z && t[1] && b.p_versionen && b.p_versionen[i] === z.version ? { key: k, value: null, version: z.version, da: true, quelle: 'unveraendert', abweichung: null } : { key: k, value: z ? z.value : null, version: z ? z.version : null, da: !!z, quelle: z ? 'tabellen' : 'verweigert', abweichung: null } })) }
    return j({ was: url.pathname, leib: o.body || null })
  }); return W
}
const nach = (l) => [...l].sort((a, b) => String(a.key || a.version).localeCompare(String(b.key || b.version)))
const lies = async (f, u, o) => { const r = await f(B + u, o); return [r.status, r.ok ? nach([].concat(await r.json())) : await r.text()] }, post = (b) => ({ method: 'POST', body: JSON.stringify(b) })
const FRAGEN = [['app_state?select=value%2Cversion%2Cupdated_at&key=eq.state%3Aa'], ['app_state?select=value,version,updated_at&key=eq.state:a&version=neq.3'], ['app_state?select=value,version,updated_at&key=eq.state:b&version=neq.4'], ['app_state?select=version,updated_at&key=eq.state:leer&value=not.is.null'], ['app_state?select=version,updated_at&key=eq.state:a&value=not.is.null'], ['app_state?select=value,version,updated_at&key=eq.state:fehlt'],
  ['app_state?select=key,value,version,updated_at&key=in.(state:a,state:b,"plan:week:21.12-27.12.26",state:fehlt)'], ['rpc/kv_tabellen_lesen', post({ p_keys: ['state:a', 'state:unbekannt', 'state:fehlt'] })], ['rpc/kv_tabellen_lesen_versioniert', post({ p_keys: ['state:a', 'state:b'], p_versionen: [3, null] })], ['rpc/kv_tabellen_lesen_versioniert', post({ p_keys: ['state:a', 'state:b'], p_versionen: [1, 5] })], ['rpc/zwilling_soll_lesen', post({})], ['rpc/zwilling_soll_lesen', post({})], ['app_config?select=key']]

describe('die Lesungen eines Durchgangs', () => {
  it('dieselben Antworten wie ohne, in jeder Reihenfolge ; und viel weniger Anfragen', async () => {
    const roh = server(), soll = await Promise.all(FRAGEN.map(([u, o]) => lies(roh.hole, u, o)))
    for (let n = 0; n < 12; n++) {
      const W = server(), V = vorratNeu({ hole: W.hole }), i = FRAGEN.map((_x, k) => k).sort((a, b) => ((a * 7 + n * 5) % 13) - ((b * 7 + n * 5) % 13)); V.beginn(); const ist = []
      if (n % 2) for (const k of i) ist[k] = await lies(V.fetch, ...FRAGEN[k]); else await Promise.all(i.map(async (k) => { ist[k] = await lies(V.fetch, ...FRAGEN[k]) }))
      expect(ist).toEqual(soll); if (!(n % 2)) expect(W.rufe.length, W.rufe.join("\n")).toBeLessThanOrEqual(7); expect(W.rufe.filter((r) => /zwilling_soll/.test(r))).toHaveLength(1)
    }
  })
  it('fällt das Paket, fragt jeder selbst und bekommt SEINEN Fehler ; der nächste Versuch fragt wieder', async () => {
    const W = server(), V = vorratNeu({ hole: W.hole }); V.beginn(); W.weg = /state:b/; const [a, b, k] = await Promise.all([lies(V.fetch, ...FRAGEN[0]), lies(V.fetch, 'app_state?select=value,version&key=eq.state:b'), lies(V.fetch, 'rpc/kv_tabellen_lesen', post({ p_keys: ['state:b'] }))])
    expect(a[0]).toBe(200); expect(b).toEqual([503, '{"message":"Störung"}']); expect(k[0]).toBe(503); W.weg = null; expect((await lies(V.fetch, 'app_state?select=value,version&key=eq.state:b'))[1]).toEqual([{ value: '"b"', version: 5 }]); expect((await lies(V.fetch, 'rpc/kv_tabellen_lesen', post({ p_keys: ['state:b'] })))[0]).toBe(200)
    W.weg = /soll_lesen/; expect((await lies(V.fetch, ...FRAGEN[10]))[0]).toBe(503); W.weg = null; expect((await lies(V.fetch, ...FRAGEN[10]))[0]).toBe(200)
  })
  it('der nächste Durchgang liest neu ; dazwischen und mit dem Ausschalter geht jede Frage selbst', async () => {
    const W = server(), V = vorratNeu({ hole: W.hole }); V.beginn(); await lies(V.fetch, ...FRAGEN[0]); W.db['state:a'] = { value: '2', version: 4 }; expect((await lies(V.fetch, ...FRAGEN[0]))[1][0].version).toBe(3); V.beginn(); expect((await lies(V.fetch, ...FRAGEN[0]))[1][0].version).toBe(4)
    V.ende(); const n = W.rufe.length; await lies(V.fetch, ...FRAGEN[0]); await lies(V.fetch, ...FRAGEN[0]); expect(W.rufe.length).toBe(n + 2); expect(W.rufe.at(-1)).toContain('select=value,version,updated_at&key=eq.state:a')
    const X = server(), A = vorratNeu({ hole: X.hole, an: () => false }); A.beginn(); await A.vorholen({ rufe: [['GET', '/a', '', '']], heute: '2026-12-23', schicken: vi.fn() }); await lies(A.fetch, ...FRAGEN[0]); await lies(A.fetch, ...FRAGEN[0]); expect(X.rufe).toHaveLength(2)
    let t = 0; const Y = server(), L = vorratNeu({ hole: Y.hole, jetzt: () => t }); L.beginn(); await lies(L.fetch, ...FRAGEN[10]); t = ALT_MS + 1; await lies(L.fetch, ...FRAGEN[10]); expect(Y.rufe).toHaveLength(2)
  })
  it('wer abbricht, stört die anderen nicht', async () => {
    const W = server(), V = vorratNeu({ hole: W.hole }), S = new AbortController(); V.beginn(); W.verz = 20; const a = lies(V.fetch, FRAGEN[10][0], { ...FRAGEN[10][1], signal: S.signal }), b = lies(V.fetch, ...FRAGEN[10]); S.abort(new Error('zu lang')); await expect(a).rejects.toThrow('zu lang'); expect((await b)[0]).toBe(200); expect(W.rufe).toHaveLength(1)
  })
  it('vorab geholt: der erste Durchgang findet alles vor ; was nicht gebraucht wird, schadet nicht', async () => {
    const W = server(), V = vorratNeu({ hole: W.hole }); await V.vorholen({ rufe: [['GET', '/rest/v1/app_state?select=key,value,version,updated_at&key=in.(state:a,plan:week:‹W+0›)', '', ''], ['POST', '/rest/v1/rpc/zwilling_soll_lesen', '{}', '']], heute: '2026-12-23', profil: 'chefin', schicken: (p, o) => V.fetch('https://x.supabase.co' + p, o) })
    const n = W.rufe.length; expect(n).toBe(2); V.beginn(); expect((await lies(V.fetch, ...FRAGEN[0]))[1]).toHaveLength(1); expect((await lies(V.fetch, FRAGEN[10][0], { method: 'POST', body: '{}', headers: { 'Content-Type': 'application/json' } }))[0]).toBe(200); expect((await lies(V.fetch, 'app_state?select=value&key=eq.plan:week:21.12-27.12.26'))[1]).toEqual([{ value: '{}' }]); expect(W.rufe).toHaveLength(n); V.beginn(); await lies(V.fetch, ...FRAGEN[0]); expect(W.rufe).toHaveLength(n + 1)
  })
  it('andere Fragen an app_state werden nicht angefasst', () => { for (const u of ['app_state?select=key&limit=1', 'app_state?select=key,value&key=like.plan:*', 'app_state?select=version&key=eq.a&version=eq.3', 'app_state?select=key,value&updated_at=gt.x', 'app_state?select=count&key=eq.a', 'app_config?select=value&key=eq.a']) expect(zeilenFrage(B + u), u).toBe(null) })
})
describe('die kleinen Lesungen in einer Anfrage (K7)', () => {
  const NAMEN = [...BUENDEL].slice(0, 15), P = 'rpc/' + BUENDEL_RUF
  /** Ein Server, der das Paket kennt: jede Lesung antwortet mit ihrem Namen, `nein` gibt einen Fehler. */
  const mit = (art) => {
    const rufe = [], hole = vi.fn(async (u, o) => {
      const f = u.slice(u.lastIndexOf('/') + 1), b = JSON.parse(o.body); rufe.push(f); const j = (x, s = 200) => new Response(JSON.stringify(x), { status: s })
      if (f !== BUENDEL_RUF) return f === NAMEN[1] ? j({ code: '42501' }, 403) : j({ f }); if (art === 'fehlt') return j({ code: 'PGRST202' }, 404); if (art === 'weg') throw new TypeError('Netz'); if (art === 'still') return new Promise(() => {}); if (art === 'kurz') return j([])
      return j(b.p_rufe.map((x) => (x.f === NAMEN[1] ? { ok: false, code: '42501' } : { ok: true, d: { f: x.f } })))
    }); return { rufe, V: vorratNeu({ hole, planen: (f, ms) => setTimeout(f, Math.min(ms, 30)) }) }
  }
  const alle = (V) => Promise.all(NAMEN.map((f) => lies(V.fetch, 'rpc/' + f, post({})))), SOLL = NAMEN.map((f, i) => (i === 1 ? [403, '{"code":"42501"}'] : [200, [{ f }]]))
  it('fünfzehn Lesungen: zwei Pakete, und nur die abgelehnte fragt selbst und bekommt IHREN Fehler', async () => { const { V, rufe } = mit(); V.beginn(); expect(await alle(V)).toEqual(SOLL); expect(rufe).toEqual([BUENDEL_RUF, BUENDEL_RUF, NAMEN[1]]) })
  for (const art of ['fehlt', 'weg', 'still', 'kurz']) it(`Paket ${art}: jede fragt selbst, dieselben Antworten`, async () => {
    const { V, rufe } = mit(art); V.beginn(); expect(await alle(V)).toEqual(SOLL); expect(rufe.filter((f) => f !== BUENDEL_RUF)).toHaveLength(15); const n = rufe.length; V.beginn(); await alle(V); expect(rufe.length - n).toBe(art === 'fehlt' ? 15 : 17)
  })
  it('eine einzelne, eine unbekannte und eine mit eigenem Kopf gehen wie bisher', async () => {
    const { V, rufe } = mit(); V.beginn(); await lies(V.fetch, 'rpc/' + NAMEN[0], post({})); await lies(V.fetch, 'rpc/fremd', post({})); await lies(V.fetch, 'rpc/' + NAMEN[2], { ...post({}), headers: { accept: 'application/vnd.pgrst.object+json' } }); expect(rufe).toEqual([NAMEN[0], 'fremd', NAMEN[2]]); expect(P).toContain('1223')
  })
  it('ohne Durchgang: nichts wird aufgehoben, zusammen geht es trotzdem ; mit dem Ausschalter jede allein', async () => {
    const { V, rufe } = mit(); expect(await alle(V)).toEqual(SOLL); await alle(V); expect(rufe).toHaveLength(6)
    const X = vi.fn(async () => new Response('1')), A = buendelNeu({ hole: X, an: () => false }); await Promise.all(NAMEN.map((f) => A.fetch(B + 'rpc/' + f, post({})))); expect(X).toHaveBeenCalledTimes(15)
  })
  it('zwei Sitzungen nie in einem Paket ; wer abbricht, stört die anderen nicht', async () => {
    const l = [], N = buendelNeu({ hole: async (u, o) => { const b = JSON.parse(o.body); l.push([new Headers(o.headers).get('authorization'), b.p_rufe.length]); return new Response(JSON.stringify(b.p_rufe.map(() => ({ ok: true, d: 1 })))) } }), S = new AbortController()
    const p = ['eins', 'zwei'].flatMap((w) => NAMEN.slice(0, 3).map((f) => N.fetch(B + 'rpc/' + f, { ...post({}), headers: { authorization: w } }))), weg = N.fetch(B + 'rpc/' + NAMEN[3], { ...post({}), headers: { authorization: 'zwei' }, signal: S.signal }); S.abort(new Error('zu lang'))
    await expect(weg).rejects.toThrow('zu lang'); for (const r of await Promise.all(p)) expect(await r.json()).toBe(1); expect(l).toEqual([['eins', 3], ['zwei', 4]])
  })
  it('vorab geholt: im Paket, und der Durchgang findet alles vor', async () => {
    const { V, rufe } = mit(); await V.vorholen({ rufe: NAMEN.map((f) => ['POST', '/rest/v1/rpc/' + f, '{}', '']), heute: '2026-12-23', schicken: (p, o) => V.fetch('https://x.supabase.co' + p, o) }); expect(rufe).toHaveLength(3); V.beginn(); expect(await alle(V)).toEqual(SOLL); expect(rufe).toHaveLength(4)
  })
})
describe('die Liste', () => {
  it('Daten hin und zurück, über den Jahreswechsel', () => {
    const t = '{"von":"2026-12-21","bis":"2026-12-27","t":"2026-12-17","w":"28.12-03.01.27","m":"2026-07"}', m = muster(t, '2026-12-23'); expect(m).toBe('{"von":"‹Mo+0›","bis":"‹So+0›","t":"‹T-6›","w":"‹W+1›","m":"‹M-5›"}'); expect(einsetzen(m, '2026-12-23')).toBe(t)
    expect(einsetzen(m, '2027-01-02')).toBe('{"von":"2026-12-28","bis":"2027-01-03","t":"2026-12-27","w":"04.01-10.01.27","m":"2026-08"}'); expect(muster('2026-12-09T12:01:00Z', '2026-12-23')).toBe(null); expect(einsetzen('‹P›', '2026-12-23', 'master')).toBe('master')
  })
  it('nur Lesen, keine Kennung, kein festes Datum', () => { expect(RUFE.length).toBeGreaterThan(60); for (const [m, p, b] of RUFE) { expect(istLesen('https://x.supabase.co' + p, m, b), p).toBe(true); if (!/rpc\/planspiel_lese_sicht_1223$/.test(p)) expect(p + b, 'Geld fragt der Motor erst nach den Rechten').not.toMatch(/lohn|gehalt/i); expect(p + b).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}|\d{4}-\d\d-\d\d|\d\d\.\d\d\.\d\d|@/) } })
})

describe('der Wochenplan, jede Woche einmal', () => {
  const T = 'https://x.supabase.co/rest/v1/rpc/plan_wochen_lesen', ruf = (V, tags, x = {}) => V.fetch(T, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ p_tags: tags }), ...x }).then(async (r) => (r.ok ? r.json() : [r.status, await r.json()]))
  const mit = ({ faellt = () => false } = {}) => { const rufe = [], hole = async (u, i) => { const { p_tags } = JSON.parse(i.body); rufe.push(p_tags); return faellt(rufe.length) ? new Response('{"code":"57014"}', { status: 500 }) : new Response(JSON.stringify(Object.fromEntries(p_tags.map((k) => [k, { woche: { k }, version: 1 }]))), { status: 200 }) }; return { rufe, V: vorratNeu({ hole }) } }
  const W = (l) => Object.fromEntries(l.map((k) => [k, { woche: { k }, version: 1 }]))
  it('dieselben Wochen, zugleich oder später: eine Frage ; danach nur, was fehlt ; der nächste Durchgang liest neu', async () => {
    const { rufe, V } = mit(); V.beginn(); expect(await Promise.all([ruf(V, ['a', 'b']), ruf(V, ['b', 'c', 'd'])])).toEqual([W(['a', 'b']), W(['b', 'c', 'd'])]); expect(rufe).toEqual([['a', 'b', 'c', 'd']])
    expect(await ruf(V, ['d', 'a'])).toEqual(W(['d', 'a'])); expect(rufe).toHaveLength(1); expect(await ruf(V, ['a', 'z'])).toEqual(W(['a', 'z'])); expect(rufe[1]).toEqual(['z']); V.ende(); V.beginn(); await ruf(V, ['a']); expect(rufe[2]).toEqual(['a'])
  })
  it('fällt die gemeinsame Frage, fragt jeder selbst und bekommt SEINEN Fehler', async () => {
    const { rufe, V } = mit({ faellt: (n) => n === 1 || n === 3 }); V.beginn(); expect(await Promise.all([ruf(V, ['a']), ruf(V, ['b'])])).toEqual([W(['a']), [500, { code: '57014' }]]); expect(rufe).toEqual([['a', 'b'], ['a'], ['b']])
  })
  it('vorab: der Plan geht als erster, in einer Frage', async () => {
    const { rufe, V } = mit(); await V.vorholen({ rufe: [...Array.from({ length: 30 }, (_, i) => ['POST', '/rest/v1/rpc/plan_wochen_lesen', JSON.stringify({ p_tags: ['w' + i] }), ''])], heute: '2026-12-23', schicken: (p, o) => V.fetch('https://x.supabase.co' + p, o), spuren: 30 }); expect(rufe).toHaveLength(1); expect(rufe[0]).toHaveLength(30)
  })
})

it('die Köpfe der Dokumente gehen nicht im Voraus, wenn die App nur nach dem Geänderten fragt', () => {
  const K = ['POST', '/rest/v1/rpc/dokumente_koepfe_stand_seit', '{}', ''], A = ['GET', '/rest/v1/app_config?select=key', '', '']
  expect(nurOffene([K, A], (k) => k === 'perf:start_lesen_1223')).toEqual([A]); expect(nurOffene([K, A], () => false)).toEqual([K, A])
})
