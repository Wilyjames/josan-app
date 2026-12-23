import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import zlib from 'node:zlib'
import vm from 'node:vm'
import { vonSeite, nachricht, bloeckeAus, startFehlt, START_BRAUCHT, PAKET_SCHLUESSEL } from '../protokoll.js'
import { packen, paketAus, paketGut } from '../paket.js'
import { horchen, tabellenAufteilen, ALLES, RUHE_MS, FENSTER_MS, NETZ_MS, STUMM_MS } from '../horchen.js'
import { antriebNeu } from '../antrieb.js'
import { WIEDER_MS } from '../../direkt/dauerlauf.js'
import { buehneNeu, sitzungVergessen, HOERT_NICHT_MS } from '../buehne.js'
import { codeHolen } from '../letzte.js'
import { kontextNeu } from '../../direkt/kontext.js'

const lies = (f) => fs.readFileSync(new URL('../../../../../' + f, import.meta.url), 'utf8')
beforeEach(() => { vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] }); vi.setSystemTime(Date.UTC(2026, 11, 23, 8)); sitzungVergessen() })
afterEach(() => vi.useRealTimers())
const T = (name, braucht, liefert, tabellen, fn) => ({ name, braucht, liefert, tabellen, rechne: fn || (async () => Object.fromEntries(liefert.map((w) => [w, { von: name }]))) })
const ruhe = async () => { for (let i = 0; i < 40; i++) await Promise.resolve() }

describe('protokoll', () => {
  it('hört nur die eigene Seite: Ursprung, Fenster, Marke, bekannte Art', () => {
    const f = {}, o = { ursprung: 'https://a.de', fenster: f }, d = nachricht('bereit', { code: 'x' })
    expect(vonSeite({ origin: 'https://a.de', source: f, data: d }, o)).toBe(d)
    for (const e of [{ origin: 'https://b.de', source: f, data: d }, { origin: 'https://a.de', source: {}, data: d }, { origin: 'https://a.de', source: f, data: { ...d, ps: 'y' } }, { origin: 'https://a.de', source: f, data: { ...d, art: 'daten' } }, { origin: 'https://a.de', source: f, data: 'bereit' }]) expect(vonSeite(e, o)).toBe(null)
    expect(vonSeite({ origin: 'https://a.de', source: undefined, data: d }, { ursprung: 'https://a.de', fenster: undefined })).toBe(null)
  })
  it('gibt nur die Blöcke der Seite weiter, und nur, was neu ist', () => {
    const w = new Map([['BAU', { geheim: 1 }], ['D1', { a: 1 }], ['Z_kern', { k: 1 }], ['Z_kom', { m: 1 }]]); expect(bloeckeAus(w)).toEqual({ bloecke: { d1: { a: 1 }, d3: { kern: { k: 1 }, kom: { m: 1 } } }, namen: ['D1', 'Z_kern', 'Z_kom'] })
    const w2 = new Map(w).set('Z_kom', { m: 2 }); expect(bloeckeAus(w2, w)).toEqual({ bloecke: { d3: { kom: { m: 2 } } }, namen: ['Z_kom'] })
  })
})
describe('paket', () => {
  it('ist genau das, was die Seite auspackt (deflate-raw, base64)', async () => {
    const w = new Map([['D1', { n: 'Köln', l: Array(20000).fill('ä') }], ['D2', []], ['Z_kern', { x: null }], ['BAU', 1]]), p = await paketAus(w, 'abcdef01'); const aus = (t) => JSON.parse(zlib.inflateRawSync(Buffer.from(t, 'base64')).toString('utf8'))
    expect(aus(p.d1)).toEqual(w.get('D1')); expect(aus(p.d2)).toEqual([]); expect(aus(p.d3)).toEqual({ kern: { x: null } }); expect(paketGut(p, 'abcdef01')).toBe(true); expect(paketGut(p, 'x')).toBe(false); expect(paketGut(null, 'x')).toBe(false); expect(await packen(0)).toBeTruthy()
  })
  it('Code der Seite: nur aus echtem JSON (die App als Ersatzseite zählt nicht)', async () => {
    const r = (typ, j, ok = true) => async () => ({ ok, headers: { get: () => typ }, json: async () => j }); expect(await codeHolen(r('application/json', { code: '0a1b2c3d' }))).toBe('0a1b2c3d'); expect(await codeHolen(r('text/html', {}))).toBe(null); expect(await codeHolen(r('application/json', { code: '<x>' }))).toBe(null); expect(await codeHolen(r('application/json', {}, false))).toBe(null)
  })
})

function hoerWelt(tabellen = ['app_state', 'schichten', 'fahrzeuge', 'plan_wochen']) {
  const H = {}, ziel = (x) => ({ ...x, h: {}, addEventListener(t, f) { this.h[t] = f }, removeEventListener(t) { delete this.h[t] } })
  const kanal = { on: vi.fn((a, b, f) => { H[b.table] = f; return kanal }), subscribe: vi.fn((f) => { H.status = f; return kanal }) }, sb = { channel: vi.fn(() => kanal), removeChannel: vi.fn() }
  const speicher = { subscribe: vi.fn((f) => { H.kv = f; return () => { H.kv = null } }) }, fenster = ziel({ navigator: { onLine: true } }), dok = ziel({ hidden: false }), wecken = vi.fn(), zustand = vi.fn()
  const h = horchen({ tabellen, wecken, zustand, sb, speicher, fenster, dok }); return { H, h, sb, kanal, fenster, dok, wecken, zustand, was: () => wecken.mock.calls.map(([s]) => [...s].sort()) }
}
describe('horchen', () => {
  it('teilt die Tabellen: eigene Klingel der App, Kanal, stumm', () => { expect(tabellenAufteilen(['schichten', 'kv_zeilen', 'x', 'x'])).toEqual({ speicher: ['kv_zeilen'], kanal: ['schichten'], stumm: ['kv_zeilen', 'x'] }) })
  it('Schlüssel des Speichers: nur der erklärte Schlüssel oder seine Familie weckt ; die Uhr schlägt im Takt', () => {
    const w = hoerWelt(['app_state#state:conf2', 'app_state#state:dt_*', 'schichten', 'uhr']); w.H.status('SUBSCRIBED'); w.H.kv({ key: 'state:fremd' }); vi.advanceTimersByTime(FENSTER_MS); expect(w.was()).toEqual([]); w.H.kv({ key: 'state:conf2' }); w.H.kv({ key: 'state:dt_7' }); vi.advanceTimersByTime(FENSTER_MS); expect(w.was()).toEqual([['app_state#state:conf2', 'app_state#state:dt_7']]); expect(w.h.stumm).toEqual([]); vi.advanceTimersByTime(NETZ_MS); expect(w.was().at(-1)).toEqual(['uhr']); w.h.stop()
  })
  it('300 Ereignisse in zwei Tabellen: ein einziges Wecken, sobald Ruhe ist ; eine Salve ohne Pause: spätestens nach 2 s', async () => {
    const w = hoerWelt(); w.H.status('SUBSCRIBED'); for (let i = 0; i < 150; i++) { w.H.schichten(); w.H.fahrzeuge() } vi.advanceTimersByTime(RUHE_MS - 1); expect(w.was()).toEqual([]); vi.advanceTimersByTime(1); expect(w.was()).toEqual([['fahrzeuge', 'schichten']])
    for (let i = 0; i < 20; i++) { w.H.schichten(); vi.advanceTimersByTime(FENSTER_MS / 20) } expect(w.was()).toHaveLength(2); w.h.stop()
  })
  it('stumme Tabellen im Takt; Kanal tot: alles im Takt; Kanal zurück: alles, einmal', () => {
    const w = hoerWelt(); w.H.status('SUBSCRIBED'); expect(w.h.stumm).toEqual(['plan_wochen']); for (let i = 0; i < STUMM_MS / NETZ_MS - 1; i++) vi.advanceTimersByTime(NETZ_MS); expect(w.was()).toEqual([]); vi.advanceTimersByTime(NETZ_MS); vi.advanceTimersByTime(5); expect(w.was()).toEqual([['plan_wochen']])
    w.H.status('CHANNEL_ERROR', new Error('x')); expect(w.zustand.mock.calls.at(-1)[0].netz).toBe('unterbrochen'); vi.advanceTimersByTime(NETZ_MS + 5); expect(w.was().at(-1)).toEqual([ALLES]); const n = w.was().length
    w.H.status('SUBSCRIBED'); vi.advanceTimersByTime(FENSTER_MS); expect(w.was().length).toBe(n + 1); expect(w.was().at(-1)).toEqual([ALLES]); expect(w.zustand.mock.calls.at(-1)[0].netz).toBe('live'); w.h.stop()
  })
  it('verdeckt oder offline: nichts lesen, beim Zurückkommen genau einmal', () => {
    const w = hoerWelt(); w.H.status('SUBSCRIBED'); w.dok.hidden = true; w.H.schichten(); vi.advanceTimersByTime(10000); expect(w.was()).toEqual([]); w.dok.hidden = false; w.dok.h.visibilitychange(); vi.advanceTimersByTime(0); expect(w.was()).toEqual([['schichten']])
    w.fenster.navigator.onLine = false; w.fenster.h.offline(); expect(w.zustand.mock.calls.at(-1)[0].netz).toBe('offline'); w.H.kv(); vi.advanceTimersByTime(FENSTER_MS); expect(w.was()).toHaveLength(1); w.fenster.navigator.onLine = true; w.fenster.h.online(); vi.advanceTimersByTime(0); expect(w.was()).toHaveLength(2); expect(w.was()[1]).toEqual([ALLES]); w.h.stop()
  })
  it('stop: Kanal zu, keine Uhr mehr, nichts wird mehr geweckt', () => { const w = hoerWelt(); w.H.status('SUBSCRIBED'); w.H.schichten(); w.h.stop(); w.h.stop(); expect(w.sb.removeChannel).toHaveBeenCalledTimes(1); expect(vi.getTimerCount()).toBe(0); expect(Object.keys(w.fenster.h)).toEqual([]) })
})

describe('antrieb', () => {
  const bau = (teile) => { const gib = vi.fn(), arbeitet = vi.fn(); const a = antriebNeu({ teile: async () => ({ teile, fehler: [] }), kontext: (alt) => kontextNeu({ alt }), gib, arbeitet, atmen: async () => {} }); return { a, gib, arbeitet, letzte: () => gib.mock.calls.at(-1)[0], wach: async (...t) => { await a.wecken(new Set(t)); vi.advanceTimersByTime(1); await ruhe(); await ruhe() } } }
  it('gibt jeden Block, sobald er fertig ist ; danach nur, was die Tabelle berührt', async () => {
    const n = { q: 0, x: 0 }; const { a, gib, letzte, wach, arbeitet } = bau([T('q', [], ['Q'], ['ta'], async () => ({ Q: { n: ++n.q } })), T('d1', ['Q'], ['D1'], []), T('d2', [], ['D2'], ['tb'], async () => ({ D2: { n: ++n.x } }))])
    await a.wecken(); expect(gib.mock.calls.map(([p]) => Object.keys(p.bloecke)).sort()).toEqual([[], ['d1'], ['d2']]); expect(Object.keys(letzte().bloecke)).toEqual([]); await wach('tb'); expect(n).toEqual({ q: 1, x: 2 }); expect(gib.mock.calls.slice(3).map(([p]) => p.bloecke)).toEqual([{ d2: { n: 2 } }, {}]); expect(gib.mock.calls.map(([p]) => p.nr)).toEqual([1, 2, 3, 4, 5]); expect(letzte().nichtGelesen).toEqual([]); expect(arbeitet.mock.calls.map(([x]) => x)).toEqual([true, false, true, false]); a.stop()
  })
  it('nie zwei Durchgänge zugleich ; eine Salve während des Lesens ergibt genau einen mehr', async () => {
    let zugleich = 0, max = 0, n = 0, frei; const tor = () => new Promise((r) => { frei = r }); const { a, wach } = bau([T('d1', [], ['D1'], ['ta'], async () => { n++; max = Math.max(max, ++zugleich); await tor(); zugleich--; return { D1: { n } } })])
    const p = a.wecken(); await ruhe(); for (let i = 0; i < 20; i++) await wach('ta'); frei(); await ruhe(); await ruhe(); frei(); await p; await ruhe(); expect([n, max]).toEqual([2, 1]); a.stop()
  })
  it('ein Fehler: der alte Stand bleibt, wird mit seiner Uhrzeit genannt und von selbst neu gelesen ; kein Recht: anders gesagt ; Folge: nennt ihre Ursache', async () => {
    let kaputt = false; const { a, gib, letzte, wach } = bau([T('q', [], ['Q'], ['ta'], async () => { if (kaputt) throw new Error('Failed to fetch'); return { Q: Date.now() } }), T('d1', ['Q'], ['D1'], [], async (K) => ({ D1: { t: K.Q } })), T('d2', [], ['D2'], [], async () => { const e = new Error('x'); e.gesperrt = true; throw e })])
    await a.wecken(); const am = letzte().gelesen; expect(letzte().nichtGelesen).toMatchObject([{ teil: 'd2', kurz: 'für dein Profil nicht sichtbar', zuletzt: null }]); kaputt = true; vi.setSystemTime(am + 60000); await wach('ta')
    const f = Object.fromEntries(letzte().nichtGelesen.map((x) => [x.teil, x])); expect(f.d1).toMatchObject({ kurz: 'nicht gelesen', weil: ['q'], zuletzt: '23.12.2026 09:00' }); expect(f.q.zuletzt).toBe('23.12.2026 09:00'); expect(a.werte().get('D1')).toEqual({ t: am })
    kaputt = false; const n = gib.mock.calls.length; vi.advanceTimersByTime(WIEDER_MS[0]); await ruhe(); await ruhe(); await ruhe(); expect(gib.mock.calls.length).toBeGreaterThan(n); expect(letzte().nichtGelesen.map((x) => x.teil)).toEqual(['d2']); expect(a.werte().get('D1').t).toBeGreaterThan(am); a.stop(); await ruhe(); expect(vi.getTimerCount()).toBe(0)
  })
  it('die Bausteine laden nicht: gesagt, und der nächste Versuch gelingt', async () => {
    let da = false; const gib = vi.fn(), fehler = vi.spyOn(console, 'error').mockImplementation(() => {}), a = antriebNeu({ teile: async () => { if (!da) throw new Error('chunk'); return { teile: [T('d1', [], ['D1'], [])], fehler: [] } }, kontext: (alt) => kontextNeu({ alt }), gib, atmen: async () => {} })
    await a.wecken(); expect(gib.mock.calls[0][0].nichtGelesen[0].satz).toBe('Neue Daten: nicht gelesen.'); da = true; await a.wecken(); expect(gib.mock.calls.at(-1)[0].nichtGelesen).toEqual([]); expect(a.werte().has('D1')).toBe(true); a.stop(); fehler.mockRestore()
  })
})

describe('bühne', () => {
  const voll = () => new Map(START_BRAUCHT.map((n) => [n, { n }]))
  function welt({ letzte = null, werte = new Map(), code = '0a1b2c3d', wer = 'konto-1' } = {}) {
    const W = { werte, bilder: [], post: [], G: null, ablage: { m: new Map(), setItem(k, v) { this.m.set(k, v) }, removeItem(k) { this.m.delete(k) } }, zu: vi.fn(), ueb: vi.fn() }
    const A = { wecken: vi.fn(async () => {}), tabellen: async () => ['schichten'], werte: () => W.werte, ganz: () => (W.werte.size ? { nr: 7, gelesen: 77, bloecke: bloeckeAus(W.werte).bloecke, nichtGelesen: [] } : null), stop: vi.fn() }
    W.A = A; W.H = { zustand: () => ({ netz: 'live', seit: 5 }), stop: vi.fn() }
    W.B = buehneNeu({ antrieb: (o) => { W.G = o; return A }, horcher: () => W.H, codeHolen: async () => code, letzteHolen: async () => letzte, ablage: W.ablage, ursprung: 'https://a.de', wer, zeige: (b) => W.bilder.push(b), schliessen: W.zu, uebernehmen: W.ueb })
    W.fenster = { location: { pathname: '/planspiel-fassung/' }, postMessage: (d, o) => W.post.push([d, o]) }; W.el = { contentWindow: W.fenster, contentDocument: { getElementById: () => ({ addEventListener: (t, f) => { W.zurApp = f } }) } }
    W.von = (art, x) => W.B.nachricht({ origin: 'https://a.de', source: W.fenster, data: nachricht(art, x) }); W.b = () => W.bilder.at(-1); return W
  }
  const L = { code: '0a1b2c3d', d1: 'a', d2: 'b', d3: 'c', gelesen: 11 }, echt = async () => { for (let i = 0; i < 30; i++) await new Promise((r) => setImmediate(r)) }
  it('letzte Lesung zuerst, das Direkte zugleich ; „bereit“ bekommt Stand und alles bisher Gelesene', async () => {
    const W = welt({ letzte: L }); await W.B.los(); expect(W.A.wecken).toHaveBeenCalled(); expect(W.b()).toMatchObject({ phase: 'seite', gelesen: 11 }); expect(JSON.parse(W.ablage.m.get(PAKET_SCHLUESSEL))).toEqual({ code: L.code, d1: 'a', d2: 'b', d3: 'c' })
    W.B.geladen(W.el); W.werte = new Map([['D1', { x: 1 }]]); W.G.gib({ nr: 1, gelesen: 50, bloecke: { d1: {} }, nichtGelesen: [] }); expect(W.post).toEqual([]); W.von('bereit'); expect(W.post.map(([d]) => d.art)).toEqual(['stand', 'daten']); expect(W.post[1]).toEqual([nachricht('daten', { nr: 7, herkunft: 'direkt', gelesen: 77, bloecke: { d1: { x: 1 } }, nichtGelesen: [] }), 'https://a.de'])
    W.G.gib({ nr: 8, gelesen: 90, bloecke: { d2: { y: 1 } }, nichtGelesen: [{ name: 'q' }] }); expect(W.post.at(-1)[0]).toMatchObject({ art: 'daten', nr: 8, bloecke: { d2: { y: 1 } } }); expect(W.b()).toMatchObject({ gelesen: 90, neu: false }); W.B.stop(); expect(W.H.stop).toHaveBeenCalled(); expect(W.ablage.m.size).toBe(0)
  })
  it('letzte Lesung einer anderen Seite zählt nicht: die Seite startet mit dem ersten Durchgang, sobald alles Nötige da ist', async () => {
    const W = welt({ letzte: { ...L, code: 'ffffffff' } }); await W.B.los(); expect(W.b().phase).toBe('laden'); W.werte = voll(); W.werte.delete('Z_bew'); W.G.gib({ nr: 1, gelesen: 5, bloecke: { d1: {} }, nichtGelesen: [] }); await echt(); expect(W.b().phase).toBe('laden'); W.werte.set('Z_bew', {}); W.G.gib({ nr: 2, gelesen: 6, bloecke: { d3: {} }, nichtGelesen: [] }); await echt(); expect(W.b()).toMatchObject({ phase: 'seite', gelesen: 77 }); expect(startFehlt(W.werte)).toEqual([]); W.B.stop()
  })
  it('Durchgang fertig und es fehlt Nötiges: gesagt, und der nächste gute Durchgang öffnet doch', async () => {
    const W = welt(); await W.B.los(); W.G.arbeitet(false); expect(W.b()).toMatchObject({ phase: 'fehler', grund: 'daten' }); W.werte = voll(); W.G.gib({ nr: 3, gelesen: 6, bloecke: { d1: {} }, nichtGelesen: [] }); await echt(); expect(W.b().phase).toBe('seite'); W.B.stop()
  })
  it('eine Seite, die nicht zuhört: „Neu laden“ wird angeboten, nichts lädt von selbst', async () => {
    const W = welt({ letzte: L }); await W.B.los(); W.B.geladen(W.el); const src = W.b().src; vi.advanceTimersByTime(HOERT_NICHT_MS); expect(W.b().neu).toBe(false); W.werte = voll(); W.G.gib({ nr: 1, gelesen: 9, bloecke: { d1: {} }, nichtGelesen: [] }); expect(W.b()).toMatchObject({ neu: true, src }); await W.B.neuLaden(); await echt(); expect(W.b().neu).toBe(false); expect(W.b().src).not.toBe(src); W.B.stop()
  })
  it('wieder geöffnet: sofort der letzte Stand dieser Sitzung, aber nie der eines anderen Kontos', async () => {
    const W = welt(); await W.B.los(); W.werte = voll(); W.G.gib({ nr: 1, gelesen: 42, bloecke: { d1: {} }, nichtGelesen: [] }); await echt(); W.B.stop(); const X = welt(); await X.B.los(); expect(X.b()).toMatchObject({ phase: 'seite', gelesen: 42 }); X.B.stop(); const Y = welt({ wer: 'konto-2' }); await Y.B.los(); expect(Y.b().phase).toBe('laden'); Y.B.stop()
  })
  it('zurück, neu lesen, übernehmen ; die App im eigenen Rahmen wird sofort erkannt ; Seite nicht im Build: gesagt', async () => {
    const W = welt({ letzte: L }); await W.B.los(); W.B.geladen(W.el); const e = { preventDefault: vi.fn(), stopPropagation: vi.fn() }; W.zurApp(e); expect(e.preventDefault).toHaveBeenCalled(); W.von('schliessen'); expect(W.zu).toHaveBeenCalledTimes(2); const n = W.A.wecken.mock.calls.length; W.von('neuLesen'); expect(W.A.wecken.mock.calls.length).toBe(n + 1); W.von('uebernehmen', { wahl: { s: 1 } }); expect(W.ueb).toHaveBeenCalledWith({ s: 1 })
    W.fenster.location.pathname = '/planspiel-fassung-laden'; W.B.geladen(W.el); expect(W.b()).toMatchObject({ phase: 'fehler', grund: 'seite', src: null }); W.B.stop(); const X = welt({ code: null }); await X.B.los(); expect(X.b()).toMatchObject({ phase: 'fehler', grund: 'seite' }); X.B.stop()
  })
})

describe('ringsum: Kopfzeilen und Service Worker', () => {
  it('nur /planspiel-fassung/* darf gerahmt werden, und nur von uns', () => {
    const h = lies('public/_headers'), b = h.split(/\n(?=\/)/).map((x) => x.split('\n').filter((z) => z && !z.startsWith('#'))), alle = b.find((x) => x[0] === '/*').join('\n'), ps = b.find((x) => x[0] === '/planspiel-fassung/*').join('\n')
    expect(alle).toMatch(/frame-ancestors 'none'/); expect(alle).toMatch(/X-Frame-Options: DENY/); expect(ps).toMatch(/! Content-Security-Policy\n/); expect(ps).toMatch(/! X-Frame-Options\n/); expect(ps).toMatch(/frame-ancestors 'self'/); expect(ps).toMatch(/connect-src 'self';/); expect(h.match(/frame-ancestors 'self'/g).length).toBe(2)
  })
  it('sw.js fasst die Seite nicht an: keine Antwort, nichts abgelegt ; andere Seiten wie gestern', () => {
    const H = {}, ablage = vi.fn(), ctx = { self: { addEventListener: (t, f) => { (H[t] = H[t] || []).push(f) }, location: { origin: 'https://a.de', href: 'https://a.de/sw.js' }, registration: {}, clients: {} }, caches: { open: async () => ({ put: ablage }), match: async () => undefined, keys: async () => [] }, fetch: async () => new Response('x', { headers: { 'content-type': 'text/html' } }), URL, Response, Request, Set, Map, Promise, setTimeout, clearTimeout, console, Date }
    ctx.globalThis = ctx; vm.createContext(ctx); vm.runInContext(lies('public/sw.js'), ctx); const ruf = (p) => { const respondWith = vi.fn((x) => { Promise.resolve(x).catch(() => {}) }); for (const f of H.fetch) f({ request: { method: 'GET', url: 'https://a.de' + p, headers: { get: () => null }, mode: 'navigate' }, respondWith, waitUntil: () => {} }); return respondWith.mock.calls.length }
    expect(ruf('/planspiel-fassung/')).toBe(0); expect(ruf('/planspiel-fassung/?von=laden&n=1')).toBe(0); expect(ruf('/planspiel-fassung/ps-0a1b2c3d.js')).toBe(0); expect(ruf('/mein_zwilling')).toBe(1); expect(ruf('/planspiel-fassung-laden')).toBe(1)
  })
})
