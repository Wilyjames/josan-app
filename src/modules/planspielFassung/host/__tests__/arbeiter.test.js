// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { antriebImArbeiter, ANLAUF_MS } from '../arbeiter.js'
import { leiheNeu, leihen, speicherVon, rechteLeihen, rechteGeliehen } from '../leihe.js'
import { rechteRoh, setRechteZeilen, setRechteKatalog, liveRollen } from '../../../../lib/rechteSpeicher.js'
import { Speicher, huelleAnziehen } from '../../direkt/arbeiter/huelle.js'
import { jeton, sitzungSetzen, fragenSetzen, sitzungJetzt, ohneErneuern } from '../../direkt/arbeiter/zugang.js'
import { istLesen, nurLesen, createClient } from '../../direkt/arbeiter/klient.js'
import { BRAUCHT } from '../protokoll.js'
import { workerOhneNetz, LIEST } from '../../../../../scripts/lib/worker-ohne-netz.mjs'

const S0 = { access_token: 'zugang', refresh_token: 'GEHEIM', provider_token: 'GEHEIM', expires_at: 9e9, user: { id: 'k1' } }
const ruhig = async () => { for (let i = 0; i < 12; i++) await Promise.resolve() }
/** Ein Worker aus Papier: was er bekommt, und was er sagt. */
function welt({ neu, still = false, ...mehr } = {}) {
  const W = { post: [], zu: 0, postMessage(x) { this.post.push(structuredClone(x)) }, terminate() { this.zu++ } }, H = { wecken: vi.fn(async () => {}), tabellen: vi.fn(async () => ['t']), stand: () => 'hier', stop: vi.fn() }
  const o = { gib: vi.fn(), gibDran: vi.fn(), arbeitet: vi.fn(), fortschritt: vi.fn(), inZweiZeiten: vi.fn(() => 'wieder') }, hier = vi.fn(() => H); let karte = { a: 'an' }, auf = null
  const A = antriebImArbeiter(o, { profil: 'chefin', sitzung: async () => S0, aufSitzung: (f) => { auf = f; return () => { auf = null } }, karte: () => karte, akteur: () => ({ drole: 'chefin' }), hier, neu: neu || (() => W), ...mehr })
  if (!still) A.vorbereiten()
  return { A, W, H, o, hier, sag: (d) => W.onmessage({ data: d }), karte: (k) => { karte = k }, auf: (s) => auf(s), hoert: () => !!auf, art: (a) => W.post.filter((x) => x.art === a) }
}
beforeEach(() => { vi.useFakeTimers(); vi.spyOn(console, 'warn').mockImplementation(() => {}); vi.spyOn(console, 'error').mockImplementation(() => {}) })
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks() })

describe('der Motor im Worker, von der Seite gesehen', () => {
  it('beim Start: Profil, Karte, Person und die Sitzung OHNE das Erneuerungs-Token ; auch später nie', async () => {
    const w = welt(); await ruhig(); expect(w.W.post[0]).toMatchObject({ art: 'start', profil: 'chefin', karte: { a: 'an' }, akteur: { drole: 'chefin' }, sitzung: { access_token: 'zugang', user: { id: 'k1' } } })
    w.auf({ ...S0, access_token: 'zugang2' }); w.sag({ art: 'frage', id: 7, was: 'sitzung' }); await ruhig(); expect(w.art('sitzung')[0].sitzung.access_token).toBe('zugang2'); expect(w.art('antwort')[0]).toMatchObject({ id: 7, wert: { access_token: 'zugang' } })
    expect(JSON.stringify(w.W.post)).not.toMatch(/GEHEIM|refresh_token|provider/); w.auf(null); expect(w.art('sitzung').at(-1).sitzung).toBe(null); w.A.stop()
  })
  it('vor dem ersten Wecken startet nichts: die aufgehobene Stadt geht allein vor', async () => {
    const neu = vi.fn(() => { throw new Error('zu früh') }), w = welt({ neu, still: true }); await ruhig(); expect(neu).not.toHaveBeenCalled(); expect(w.A.kannWarten()).toBe(false); expect(vi.getTimerCount()).toBe(0); w.A.wecken(); await ruhig(); expect(neu).toHaveBeenCalledTimes(1); w.A.stop()
  })
  it('die Karte geht wieder hin, wenn sie sich geändert hat ; die Sonnetten gehen wörtlich durch', async () => {
    const w = welt(); await ruhig(); w.sag({ art: 'bereit' }); await w.A.wecken(); await w.A.wecken(new Set(['schichten', 'app_state#state:conf2'])); expect(w.art('karte')).toEqual([]); expect(w.art('wecken').map((x) => x.tabellen)).toEqual([null, ['schichten', 'app_state#state:conf2']])
    w.karte({ a: 'aus' }); await w.A.wecken(new Set(['uhr'])); expect(w.art('karte')).toEqual([{ art: 'karte', karte: { a: 'aus' } }]); expect(w.W.post.at(-1).art).toBe('wecken'); w.A.stop()
  })
  it('ein Wert kommt einmal und bleibt ; „wird gelesen“ ist kein Stand', async () => {
    const w = welt(); await ruhig(); w.sag({ art: 'gib', neu: [{ n: 'D1', t: '1' }, { n: 'D2', t: '2' }], p: { gelesen: 5, erst: true, werte: null } }); expect(w.o.gib.mock.calls[0][0]).toMatchObject({ gelesen: 5, erst: true }); expect(w.A.stand()).toBe(null)
    w.sag({ art: 'gib', neu: [{ n: 'D2', t: '3' }], p: { gelesen: 6, werte: null } }); const p = w.o.gib.mock.calls[1][0]; expect([...p.werte]).toEqual([['D1', 1], ['D2', 3]]); expect(w.A.stand()).toBe(p)
    w.sag({ art: 'ruf', name: 'gibDran', x: { dran: 1 } }); w.sag({ art: 'fortschritt', n: 1, von: 4 }); expect(w.o.gibDran).toHaveBeenCalledWith({ dran: 1 }); expect(w.o.fortschritt).toHaveBeenCalledWith(1, 4)
    w.sag({ art: 'frage', id: 1, was: 'inZweiZeiten' }); await ruhig(); expect(w.art('antwort')).toEqual([{ art: 'antwort', id: 1, wert: 'wieder' }]); const t = w.A.tabellen(); await ruhig(); w.sag({ art: 'tabellen', t: ['x'] }); expect(await t).toEqual(['x']); w.A.stop()
  })
  it('schließen beendet den Worker sofort ; danach kommt nichts mehr an, keine Uhr läuft weiter', async () => {
    const w = welt(); await ruhig(); const hoeren = w.W.onmessage; w.A.stop(); expect(w.W.zu).toBe(1); expect(w.hoert()).toBe(false); hoeren({ data: { art: 'gib', neu: [], p: {} } }); expect(w.o.gib).not.toHaveBeenCalled(); expect(vi.getTimerCount()).toBe(0)
  })
  it.each([
    ['kein Worker im Browser', { neu: () => { throw new Error('Worker is not defined') } }, () => {}],
    ['Datei nicht geladen', {}, (w) => w.W.onerror({ message: '', preventDefault() {} })],
    ['er sagt, dass es nicht geht', {}, (w) => w.sag({ art: 'geht_nicht', grund: 'x' })],
    ['er schweigt', {}, () => vi.advanceTimersByTime(ANLAUF_MS)],
  ])('geht nicht (%s): derselbe Motor in der Seite, mit allen Rufen von vorher, und die Konsole sagt es', async (_n, o, kaputt) => {
    const w = welt(o), t = w.A.tabellen(); w.A.wecken(); w.A.wecken(new Set(['uhr'])); await ruhig(); kaputt(w); await ruhig()
    expect(w.hier).toHaveBeenCalledTimes(1); expect(w.H.wecken.mock.calls.map(([x]) => x && [...x])).toEqual([undefined, ['uhr']]); expect(await t).toEqual(['t']); expect(w.A.stand()).toBe('hier'); expect(console.warn.mock.calls.flat().join()).toMatch(/Worker geht nicht/)
    await w.A.wecken(new Set(['y'])); expect(w.H.wecken).toHaveBeenCalledTimes(3); w.A.stop(); expect(w.H.stop).toHaveBeenCalled(); expect(vi.getTimerCount()).toBe(0)
  })
  it('die Rechte: was die App gelesen hat, geht beim Start mit ; nur die einer Rolle oder keine: der Worker liest selbst', async () => {
    const zeilen = [{ rolle: 'geschaeftsfuehrung', permission: 'ansicht.stamm' }, { rolle: 'mitarbeiter', permission: 'ansicht.plan' }]
    expect(rechteLeihen({ zeilen: null })).toBe(null); expect(rechteLeihen({ zeilen: zeilen.slice(1), katalog: ['a'] })).toBe(null); const r = rechteLeihen({ zeilen, katalog: ['ansicht.stamm', 'ansicht.x'] })
    const w = welt({ rechte: () => r }); await ruhig(); expect(w.W.post[0].rechte).toEqual(r); w.A.stop(); const vorher = rechteRoh()
    try { expect(rechteGeliehen(null)).toBe(false); expect(rechteGeliehen(r)).toBe(true); expect(liveRollen('ansicht.stamm')).toEqual(['chefin']); expect(liveRollen('ansicht.x')).toEqual([]) } finally { setRechteKatalog(vorher.katalog); setRechteZeilen(vorher.zeilen) }
  })
  it('ein Fehler NACH dem Start wirft den Worker nicht weg', async () => { const w = welt(); await ruhig(); w.sag({ art: 'bereit' }); w.W.onerror({ message: 'ein Teil' }); expect(w.hier).not.toHaveBeenCalled(); expect(w.W.zu).toBe(0); w.A.stop() })
})

describe('der Worker liest nur', () => {
  const R = 'https://x.supabase.co/rest/v1/'
  it('GET, HEAD und Lese-Funktionen gehen ; jedes Schreiben wird vor dem Netz abgelehnt', async () => {
    for (const [u, m, b] of [[R + 'schichten?select=*', 'GET'], [R + 'app_state', 'HEAD'], [R + 'rpc/kv_tabellen_lesen', 'POST'], [R + 'rpc/tagesbericht_team', 'POST'], [R + 'rpc/netz_zwilling_verlauf', 'POST'], ['https://x.supabase.co/functions/v1/admin-accounts', 'POST', '{"action":"list"}']]) expect(istLesen(u, m, b), u).toBe(true)
    const nein = [[R + 'app_state', 'POST'], [R + 'app_state?key=eq.a', 'PATCH'], [R + 'schichten', 'DELETE'], [R + 'x', 'PUT'], [R + 'rpc/rechte_setzen', 'POST'], [R + 'rpc/zwilling_fakten_melden', 'POST'], [R + 'rpc/unbekannt_neu', 'POST'], ['https://x.supabase.co/functions/v1/admin-accounts', 'POST', '{"action":"delete"}'], ['https://x.supabase.co/functions/v1/anders', 'POST', '{"action":"list"}'], ['https://x.supabase.co/auth/v1/token?grant_type=refresh_token', 'POST'], ['https://x.supabase.co/storage/v1/object/a', 'POST']]
    const hole = vi.fn(async () => new Response('[]')), f = nurLesen(hole); for (const [u, m, b] of nein) { expect(istLesen(u, m, b), m + u).toBe(false); expect((await f(u, { method: m, body: b })).status).toBe(405) }
    expect(hole).not.toHaveBeenCalled(); await f(new Request(R + 'schichten')); expect(hole).toHaveBeenCalledTimes(1); expect((await f(new Request(R + 'schichten', { method: 'DELETE' }))).status).toBe(405)
  })
  it('der Klient sendet das geliehene Token, erneuert und meldet nie ab, und öffnet keinen Kanal', async () => {
    vi.useRealTimers(); sitzungSetzen(S0); expect(sitzungJetzt()).not.toHaveProperty('refresh_token'); const rufe = [], sb = createClient('https://x.supabase.co', 'oeffentlich', { global: { fetch: async (u, i) => { rufe.push([String(u), new Headers(i.headers).get('authorization')]); return new Response('[]', { headers: { 'content-type': 'application/json' } }) } }, auth: { storage: {} } })
    expect((await sb.from('schichten').select('id')).error).toBe(null); expect(rufe[0][1]).toBe('Bearer zugang'); expect((await sb.from('schichten').insert({ a: 1 })).error).toBeTruthy(); expect(rufe).toHaveLength(1)
    expect((await sb.auth.getSession()).data.session.user.id).toBe('k1'); for (const f of ['refreshSession', 'signOut', 'setSession']) expect((await sb.auth[f]()).error).toBeTruthy(); expect(sb.channel('x').on().subscribe().state).toBe('closed'); expect(sb.getChannels()).toEqual([]); sitzungSetzen(null)
  })
  it('ein Token kurz vor dem Ende: die Seite wird gefragt, einmal für alle ; antwortet sie nicht, bleibt das alte', async () => {
    const f = vi.fn(async () => ({ ...S0, access_token: 'neu', expires_at: 2000 })); fragenSetzen(f); sitzungSetzen({ ...S0, expires_at: 1000 }); expect(await jeton(900000)).toBe('zugang'); expect(f).not.toHaveBeenCalled()
    expect(await Promise.all([jeton(990000), jeton(990000)])).toEqual(['neu', 'neu']); expect(f).toHaveBeenCalledTimes(1); fragenSetzen(async () => null); expect(await jeton(1999000)).toBe('neu'); sitzungSetzen(null); expect(await jeton()).toBe(null); expect(ohneErneuern(null)).toBe(null)
  })
})

describe('was die Seite leiht', () => {
  it('nur die genannten kleinen Einstellungen: keine Sitzung, keine Kopie von Daten ; nur wenn sich etwas geändert hat', () => {
    const s = new Speicher(); for (const k of ['sb-x-auth-token', 'spiegel:state:ln', 'josan_sitzung_letzte', 'ausstand:schreiben', 'josan:anmelde-welt']) s.setItem(k, 'nie'); s.setItem('josan:smart:aufschuebe', '[1]'); s.setItem('material:rueckgaben:gesendet:1', 'x')
    expect(speicherVon(s)).toEqual({ 'josan:smart:aufschuebe': '[1]', 'material:rueckgaben:gesendet:1': 'x' })
    const Q = [{ queryKey: ['chat-abt-buero', 'chefin', 1, 0], state: { data: [1], dataUpdatedAt: 5 } }, { queryKey: ['chat-abt-buero', 'x'], state: {} }], client = { getQueryCache: () => ({ findAll: () => Q }) }, leihe = leiheNeu({ client, speicher: () => s }), a = leihe()
    expect(a.abfragen).toEqual([[['chat-abt-buero', 'chefin', 1, 0], [1], 5]]); expect(leihe()).toBe(null); s.removeItem('josan:smart:aufschuebe'); const b = leihe(); expect(b.speicher).toEqual({ 'material:rueckgaben:gesendet:1': 'x' })
    const dort = new Speicher(), c = { setQueryData: vi.fn() }; leihen(a, { client: c, speicher: dort }); expect(c.setQueryData).toHaveBeenCalledWith(['chat-abt-buero', 'chefin', 1, 0], [1], { updatedAt: 5 }); expect(dort.getItem('josan:smart:aufschuebe')).toBe('[1]'); leihen(b, { client: c, speicher: dort }); expect(dort.getItem('josan:smart:aufschuebe')).toBe(null)
  })
  it('hinaus geht nur, was die Bühne zeigt', () => { expect(['D1', 'D2', 'Z_kern', 'Z_profil', 'ENTSCHIEDEN', 'BAU', 'Q', 'KENN', 'DINGE', 'KOSTEN'].filter(BRAUCHT)).toEqual(['D1', 'D2', 'Z_kern', 'Z_profil', 'ENTSCHIEDEN']) })
  it('die Hülle nimmt dem Worker nichts weg', () => { const nav = {}, g = { navigator: nav, location: 1 }; huelleAnziehen(g); expect(g.window).toBe(g); expect(g.navigator).toBe(nav); expect(g.location).toBe(1); g.localStorage.setItem('a', 1); expect(g.localStorage.getItem('a')).toBe('1'); expect(g.document.createElement('a').tagName).toBe('A') })
})

describe('der Bau', () => {
  const src = new URL('../../../../', import.meta.url).pathname, plug = (von) => { const p = workerOhneNetz(); p.configResolved({ bundleChain: [src + von] }); return p }
  it('nur dieser Worker bekommt die Lese-Schicht der App, und darin den Klienten, der nur liest ; jeder andere bleibt ohne Netz', () => {
    const m = plug(LIEST), r = plug('modules/planspielFassung/direkt/szenen.worker.js'); expect(m.resolveId('@supabase/supabase-js', src + 'supabase.js')).toMatch(/arbeiter\/klient\.js$/); expect(m.resolveId('@supabase/supabase-js', src + 'modules/planspielFassung/direkt/arbeiter/klient.js')).toBe(null); expect(m.resolveId('./supabase.js', src + 'x.js')).toBe(null)
    expect(r.resolveId('./supabase.js', src + 'x.js')).toMatch(/ohneNetz\.js$/); expect(r.resolveId('./data/backendFlag.js', src + 'x.js')).toMatch(/schalterKarte\.js$/); expect(r.outputOptions({ format: 'iife' })).toEqual({ format: 'iife', codeSplitting: false }); expect(m.outputOptions({}).format).toBe('es')
  })
})
