import { bandFolgen, bandUnten } from '../band.js'
import { Werte, packe, auspacke } from '../texte.js'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import vm from 'node:vm'
import zlib from 'node:zlib'
import { letzteNeu, codeHolen, packen, FORM } from '../letzte.js'
import { vonSeite, bloeckeVon, startFehlt, START_BRAUCHT, STUECKE, SEITE } from '../protokoll.js'
import { sagen } from '../sagen.js'
import { horchen, tabellenAufteilen, ALLES, RUHE_MS, FENSTER_MS, NETZ_MS, STUMM_MS, VOLL_MS, ZWILLING_MS, KANAL_MS, ANLAUF_MS } from '../horchen.js'
import { antriebNeu } from '../antrieb.js'
import { WIEDER_MS } from '../../direkt/dauerlauf.js'
import { buehneNeu, sitzungVergessen, PULS_MS, GUT_MS, FRAGE_MS, GEDULD_MS, WIEDER_SEITE_MS } from '../buehne.js'
import { kontextNeu } from '../../direkt/kontext.js'
import { schalterLeserSetzen } from '../../../../lib/schalterKarte.js'

const lies = (f) => fs.readFileSync(new URL('../../../../../' + f, import.meta.url), 'utf8')
beforeEach(() => { vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] }); vi.setSystemTime(Date.UTC(2026, 11, 23, 8)); sitzungVergessen() })
afterEach(() => vi.useRealTimers())
const T = (name, braucht, liefert, tabellen, fn) => ({ name, braucht, liefert, tabellen, rechne: fn || (async () => Object.fromEntries(liefert.map((w) => [w, { von: name }]))) })
const ruhe = async () => { for (let i = 0; i < 40; i++) await Promise.resolve() }

describe('protokoll', () => {
  it('hört nur die eigene Seite: Ursprung, Fenster, Marke, bekannte Art', () => {
    const f = {}, o = { ursprung: 'https://a.de', fenster: f }, d = { von: 'josan-planspiel', art: 'bereit' }
    expect(vonSeite({ origin: 'https://a.de', source: f, data: d }, o)).toBe(d)
    for (const e of [{ origin: 'https://b.de', source: f, data: d }, { origin: 'https://a.de', source: {}, data: d }, { origin: 'https://a.de', source: f, data: { ...d, von: 'josan-app' } }, { origin: 'https://a.de', source: f, data: { ...d, art: 'stand' } }, { origin: 'https://a.de', source: f, data: 'bereit' }]) expect(vonSeite(e, o)).toBe(null)
    expect(vonSeite({ origin: 'https://a.de', source: undefined, data: d }, { ursprung: 'https://a.de', fenster: undefined })).toBe(null)
  })
  it('Entscheidungen reisen in d3, wenn sie gelesen sind', () => { expect(bloeckeVon(new Map([['ENTSCHIEDEN', { a: 1 }]])).d3).toEqual({ entschieden: { a: 1 } }); expect(bloeckeVon(new Map([['ENTSCHIEDEN', null]])).d3).toEqual({}) })
  it('gibt nur die Blöcke der Seite weiter', () => { expect(bloeckeVon(new Map([['BAU', { geheim: 1 }], ['D1', { a: 1 }], ['D2', 2], ['Z_kern', { k: 1 }], ['Z_kom', { m: 1 }]]))).toEqual({ d1: { a: 1 }, d2: 2, d3: { kern: { k: 1 }, kom: { m: 1 } } }) })
})
describe('sagen', () => {
  const teile = [{ name: 'q', braucht: [], liefert: ['Q'], tabellen: [] }, { name: 'd', braucht: ['Q'], liefert: ['D1'], tabellen: ['ist_zeiten'] }]
  it('Störung, Folge, kein Recht: drei verschiedene Sätze ; der alte Stand mit seiner Uhrzeit', () => {
    const wann = new Map([['q', Date.UTC(2026, 11, 23, 7)]]); expect(sagen([{ name: 'q', zustand: 'fehler', grund: 'Failed to fetch' }, { name: 'd', zustand: 'ausgelassen', grund: 'es fehlt Q' }], teile, wann)).toEqual([{ was: 'Wochenplan und Regeln', grund: 'keine Antwort vom Server', stand: '2026-12-23T07:00:00.000Z' }, { was: 'Häuser und Dinge der Stadt', grund: 'es fehlt: Wochenplan und Regeln' }])
    expect(sagen([{ name: 'q', zustand: 'gesperrt', grund: 'x' }], teile, wann)).toEqual([{ was: 'Wochenplan und Regeln', grund: 'für dein Profil nicht sichtbar' }])
  })
  it('kein innerer Name auf dem Schirm', () => { expect(sagen([{ name: 'd', zustand: 'ausgelassen', grund: 'es fehlt Q, FILES' }], [{ name: 'd', braucht: ['Q', 'FILES'], liefert: ['D1'], tabellen: [] }], new Map())).toEqual([{ was: 'Häuser und Dinge der Stadt', grund: 'es fehlt: Wochenplan und Regeln' }]) })
  it('Quellen der App, die nicht gelesen sind: genannt, mit ihrer Uhrzeit oder dem Recht', () => { expect(sagen([], teile, new Map(), null, [{ name: 'Wochenplan', zustand: 'nicht_gelesen', grund: 'fehler', gelesenAm: null }, { name: 'Finanzen', zustand: 'kein_recht' }, { name: 'Lage', zustand: 'alt', gelesenAm: '2026-12-23T07:00:00.000Z' }])).toEqual([{ was: 'Wochenplan' }, { was: 'Finanzen', grund: 'für dein Profil nicht sichtbar' }, { was: 'Lage', stand: '2026-12-23T07:00:00.000Z' }]) })
  it('gelesen, aber eine Quelle ist dem Profil verborgen: gesagt ; Rechte nicht gelesen: gesagt ; alles da: nichts', () => {
    const b = [{ name: 'q', zustand: 'fertig' }, { name: 'd', zustand: 'fertig' }]; expect(sagen(b, teile, new Map(), { geprueft: true, sicht: { ist_zeiten: 'zu' } })).toEqual([{ was: 'Ist-Zeiten', grund: 'für dein Profil nicht sichtbar' }]); expect(sagen(b, teile, new Map(), { geprueft: false, sicht: {} })[0].was).toBe('Rechte'); expect(sagen(b, teile, new Map(), { geprueft: true, sicht: { ist_zeiten: 'offen' } })).toEqual([])
  })
})

function hoerWelt(tabellen = ['app_state', 'plan_wochen'], { status = 'SUBSCRIBED' } = {}) {
  const H = { status }, ziel = (x) => ({ ...x, h: {}, addEventListener(t, f) { this.h[t] = f }, removeEventListener(t) { delete this.h[t] } }), ab = vi.fn()
  const speicher = { subscribe: vi.fn((f) => { H.kv = (key) => f({ key }); return ab }) }, fenster = ziel({ navigator: { onLine: true } }), dok = ziel({ hidden: false }), wecken = vi.fn(), zustand = vi.fn(), zwAb = vi.fn()
  const h = horchen({ tabellen, wecken, zustand, speicher, kanal: () => H.status && { status: H.status }, fenster, dok, zwilling: (f) => { H.zw = f; return zwAb } }); return { H, h, ab, zwAb, fenster, dok, wecken, zustand, was: () => wecken.mock.calls.map(([s]) => [...s].sort()), netz: () => zustand.mock.calls.at(-1)[0].netz, minuten: (n) => { for (let i = 0; i < n * 12; i++) vi.advanceTimersByTime(5000); vi.advanceTimersByTime(1) } }
}
describe('horchen', () => {
  it('teilt die Tabellen: was klingelt, was der Zwilling meldet, was stumm ist', () => { expect(tabellenAufteilen(['schichten', 'kv_zeilen', 'app_state#state:conf2', 'zwilling_soll', 'zwilling_bild', 'uhr', 'spaeter:app_state#state:x', 'x', 'x'])).toEqual({ schluessel: ['app_state#state:conf2'], zwilling: ['zwilling_soll'], stumm: ['kv_zeilen', 'schichten', 'x', 'zwilling_bild'] }) })
  it('Schlüssel des Speichers: nur der erklärte Schlüssel oder seine Familie weckt ; die Uhr schlägt jede Minute', () => {
    const w = hoerWelt(['app_state#state:conf2', 'app_state#plan:*', 'uhr']); w.H.kv('state:fremd'); vi.advanceTimersByTime(FENSTER_MS); expect(w.was()).toEqual([]); w.H.kv('state:conf2'); w.H.kv('plan:week:x'); vi.advanceTimersByTime(FENSTER_MS); expect(w.was()).toEqual([['app_state#plan:week:x', 'app_state#state:conf2']]); w.minuten(1); expect(w.was().at(-1)).toEqual(['uhr']); w.h.stop()
  })
  it('die App hat den Plan selbst neu gelesen: die Woche klingelt sofort, auch ohne Signal der Basis ; fremde Schlüssel nie', () => {
    const w = hoerWelt(['app_state#plan:*']); w.fenster.h['josan:plan-gelesen']({ detail: { keys: ['plan:week:x', 'state:fremd'] } }); vi.advanceTimersByTime(0); expect(w.was()).toEqual([['app_state#plan:week:x']]); w.fenster.h['josan:plan-gelesen']({}); vi.advanceTimersByTime(FENSTER_MS); expect(w.was()).toHaveLength(1); w.h.stop()
  })
  it('ein Regler, in der Stadt gespeichert: nur die Tabellen der Regler klingeln, sofort und einmal', () => {
    const w = hoerWelt(['zwilling_frist', 'zwilling_fakten', 'zwilling_autonomie', 'mitarbeiter', 'app_state#plan:*']); w.fenster.h['josan:einstellung-gespeichert'](); vi.advanceTimersByTime(0); expect(w.was().map((l) => [...l].sort())).toEqual([['zwilling_autonomie', 'zwilling_frist']]); w.h.stop()
  })
  it('300 Signale: ein einziges Wecken, sobald Ruhe ist ; eine Salve ohne Pause: spätestens nach 2 s', () => {
    const w = hoerWelt(); for (let i = 0; i < 300; i++) w.H.kv('state:a'); vi.advanceTimersByTime(RUHE_MS - 1); expect(w.was()).toEqual([]); vi.advanceTimersByTime(1); expect(w.was()).toEqual([['app_state#state:a']]); for (let i = 0; i < 20; i++) { w.H.kv('state:b'); vi.advanceTimersByTime(FENSTER_MS / 20) } expect(w.was()).toHaveLength(2); w.h.stop()
  })
  it('stumme Tabellen alle 5 Minuten, alles alle 30 Minuten', () => {
    const w = hoerWelt(); w.minuten(STUMM_MS / NETZ_MS - 1); expect(w.was()).toEqual([]); w.minuten(1); expect(w.was()).toEqual([['plan_wochen']]); w.minuten((VOLL_MS - STUMM_MS) / NETZ_MS); expect(w.was().filter(([t]) => t === ALLES)).toHaveLength(1); w.h.stop()
  })
  it('der Kanal der App fällt: gesagt, alles jede Minute ; er kommt zurück: alles, einmal ; am Anfang hat er 10 s', () => {
    const w = hoerWelt(); expect(w.netz()).toBe('live'); w.H.status = 'CHANNEL_ERROR'; vi.advanceTimersByTime(KANAL_MS); expect(w.netz()).toBe('unterbrochen'); w.minuten(1); expect(w.was()).toEqual([[ALLES]]); w.H.status = 'SUBSCRIBED'; vi.advanceTimersByTime(KANAL_MS + RUHE_MS); expect(w.netz()).toBe('live'); expect(w.was()).toHaveLength(2); w.h.stop()
    const x = hoerWelt(['app_state'], { status: null }); expect(x.netz()).toBe('live'); vi.advanceTimersByTime(ANLAUF_MS + KANAL_MS); expect(x.netz()).toBe('unterbrochen'); x.h.stop()
  })
  it('verdeckt oder offline: nichts lesen, beim Zurückkommen genau einmal', () => {
    const w = hoerWelt(); w.dok.hidden = true; w.H.kv('state:a'); vi.advanceTimersByTime(10000); expect(w.was()).toEqual([]); w.dok.hidden = false; w.dok.h.visibilitychange(); vi.advanceTimersByTime(0); expect(w.was()).toEqual([['app_state#state:a']])
    w.fenster.navigator.onLine = false; w.fenster.h.offline(); expect(w.netz()).toBe('offline'); w.H.kv('state:a'); vi.advanceTimersByTime(FENSTER_MS); expect(w.was()).toHaveLength(1); w.fenster.navigator.onLine = true; w.fenster.h.online(); vi.advanceTimersByTime(0); expect(w.was()[1]).toEqual([ALLES]); expect(w.was()).toHaveLength(2); w.h.stop()
  })
  it('Signal des Zwillings: sofort, danach höchstens alle 30 s, und keins geht verloren (ein Durchgang weckt nie den nächsten)', () => {
    const w = hoerWelt(['zwilling_fakten']); w.H.zw(); vi.advanceTimersByTime(RUHE_MS + 1); expect(w.was()).toEqual([['zwilling_fakten']]); for (let i = 0; i < 5; i++) { w.H.zw(); vi.advanceTimersByTime(1000) } expect(w.was()).toHaveLength(1); vi.advanceTimersByTime(ZWILLING_MS); expect(w.was()).toHaveLength(2); w.h.stop()
  })
  it('stop: abgemeldet, keine Uhr mehr, nichts wird mehr geweckt', () => { const w = hoerWelt(['app_state', 'zwilling_fakten']); w.H.kv('state:a'); w.H.zw(); w.h.stop(); w.h.stop(); expect(w.ab).toHaveBeenCalledTimes(1); expect(w.zwAb).toHaveBeenCalledTimes(1); expect(vi.getTimerCount()).toBe(0); expect(Object.keys(w.fenster.h)).toEqual([]) })
})
describe('letzte Lesung', () => {
  const x = { gelesen: 5, d1: '{"a":"ä"}', d2: '{}', d3: '{}', nichtGelesen: [] }
  it('legt nur eine vollständige Lesung ab, höchstens alle 5 Minuten, in der Form, die die Seite auspackt', async () => {
    let t = 0; const rpc = vi.fn(async () => ({ data: { ok: true } })), l = letzteNeu({ rpc }, { code: async () => '0a1b2c3d', jetzt: () => t }); await l.ablegen({ ...x, nichtGelesen: [{ was: 'q' }] }); expect(rpc).not.toHaveBeenCalled(); await l.ablegen(x); await l.ablegen({ ...x, gelesen: 9 }); expect(rpc).toHaveBeenCalledTimes(1); const a = rpc.mock.calls[0][1]; expect(a.p_fassung).toBe('0a1b2c3d'); expect(zlib.inflateRawSync(Buffer.from(a.p_teile.d1, 'base64')).toString('utf8')).toBe(x.d1); t = 300000; await l.ablegen({ ...x, gelesen: 400000 }); expect(rpc).toHaveBeenCalledTimes(2)
    expect(await letzteNeu({}, { code: async () => { throw new Error('x') } }).holen()).toBe(null)
  })
  it('holt sie zurück: d1 und d2 gepackt, d3 offen, damit die Bühne einsetzt, wer davor sitzt', async () => {
    const p = (t) => zlib.deflateRawSync(Buffer.from(t)).toString('base64'), z = ['d1', 'd2', 'd3'].map((teil) => ({ teil, inhalt: p(`{"ä":"${teil}"}`), hinterlegt_am: '1970-01-01T00:00:11.000Z' })), sb = { from: () => ({ select: () => ({ like: (_, m) => ({ in: async () => ({ data: m === '0a1b2c3d.*' ? z : [] }) }) }) }) }
    expect(await letzteNeu(sb, { code: async () => '0a1b2c3d' }).holen()).toEqual({ d1: p('{"ä":"d1"}'), d2: p('{"ä":"d2"}'), d3: '{"ä":"d3"}', gelesen: 11000 })
  })
  it('eine Quelle, die diesem Konto zu ist, hindert das Hinterlegen nicht und bleibt benannt ; eine Panne hindert es', async () => {
    let da = null; const sb = { rpc: vi.fn(async (_, a) => { da = a; return { data: { ok: true } } }), from: () => ({ select: () => ({ like: () => ({ in: async () => ({ data: Object.entries(da.p_teile).map(([teil, inhalt]) => ({ teil, inhalt, hinterlegt_am: da.p_gelesen })) }) }) }) }) }
    const zu = { was: 'Probleme der Unterkunft', grund: 'für dein Profil nicht sichtbar' }, x = { gelesen: 11000, d1: '{"a":1}', d2: '{"b":2}', d3: '{"kern":{"ä":3}}' }, l = () => letzteNeu(sb, { code: async () => '0a1b2c3d', jetzt: () => 0 })
    await l().ablegen({ ...x, nichtGelesen: [zu, { was: 'Wochenplan' }] }); expect(sb.rpc).not.toHaveBeenCalled()
    await l().ablegen({ ...x, nichtGelesen: [zu] }); expect(sb.rpc).toHaveBeenCalledTimes(1); const y = await l().holen(); expect(y.nichtGelesen).toEqual([zu]); expect(y.d3).toBe(x.d3); expect(y.gelesen).toBe(11000)
  })
  it('gefragt und abgelegt wird unter der FORM, nicht unter dem Code der Seite: eine Lesung alter Form kommt nie zurück ; der Name passt in die Tür der Datenbank', async () => {
    const gefragt = [], sb = { from: () => ({ select: () => ({ like: (_s, m) => ({ in: async () => { gefragt.push(m); return { data: [], error: null } } }) }) }), rpc: vi.fn(async () => ({ data: { ok: true }, error: null })) }, code = () => codeHolen(async () => ({ ok: true, headers: { get: () => 'application/json' }, json: async () => ({ code: 'f4cacc33' }) }))
    const l = letzteNeu(sb, { code, jetzt: () => 0 }); await l.holen(); await l.ablegen({ gelesen: 1, d1: '{}', d2: '{}', d3: '{}', nichtGelesen: [] }); expect(gefragt).toEqual([FORM + '.*']); expect(sb.rpc.mock.calls[0][1].p_fassung).toBe(FORM); expect(FORM).toMatch(/^[A-Za-z0-9-]{1,30}$/); expect(FORM).not.toBe('f4cacc33')
  })
  it('Code der Seite: nur aus echtem JSON (die App als Ersatzseite zählt nicht)', async () => { const r = (typ, j) => async () => ({ ok: true, headers: { get: () => typ }, json: async () => j }); expect(await codeHolen(r('application/json', { code: '0a1b2c3d' }))).toBe(FORM); expect(await codeHolen(r('text/html', {}))).toBe(null); expect(await codeHolen(r('application/json', { code: '<x>' }))).toBe(null) })
})

describe('antrieb', () => {
  const bau = (teile, mehr = {}) => { const gib = vi.fn(), arbeitet = vi.fn(), gibDran = vi.fn(); const a = antriebNeu({ teile: async () => ({ teile, fehler: [] }), kontext: (alt) => kontextNeu({ alt }), gib: (s) => gib({ ...s, werte: new Map(s.werte) }), gibDran, arbeitet, atmen: async () => {}, ...mehr }); return { a, gib, gibDran, arbeitet, letzte: () => gib.mock.calls.at(-1)[0], wach: async (...t) => { await a.wecken(new Set(t)); vi.advanceTimersByTime(1); await ruhe(); await ruhe() } } }
  it('ein Durchgang = eine Lieferung, ganz ; danach rechnet nur, was die Tabelle berührt ; eine Übergabe wartet nicht', async () => {
    const n = { q: 0, x: 0 }, schritt = vi.fn(); const { a, gib, gibDran, letzte, wach, arbeitet } = bau([T('q', [], ['Q'], ['ta'], async () => ({ Q: { n: ++n.q } })), T('d1', ['Q'], ['D1'], []), T('d2', [], ['D2'], ['tb'], async () => ({ D2: { n: ++n.x } })), T('dran', [], ['DRAN'], [], async () => { expect(gib).not.toHaveBeenCalled(); return { DRAN: { um: 1 } } })], { fortschritt: schritt })
    await a.wecken(); expect(schritt.mock.calls).toEqual([[1, 4], [2, 4], [3, 4], [4, 4]]); expect(gib).toHaveBeenCalledTimes(1); expect([...letzte().werte.keys()].sort()).toEqual(['D1', 'D2', 'DRAN', 'Q']); expect(gibDran).toHaveBeenCalledWith({ dran: { um: 1 }, faelle: null }); await wach('tb'); expect(n).toEqual({ q: 1, x: 2 }); expect(gib).toHaveBeenCalledTimes(2); expect(letzte().nichtGelesen).toEqual([]); expect(letzte().lesung.fehlt).toContain('Fälle'); expect(arbeitet.mock.calls.map(([x]) => x)).toEqual([true, false, true, false]); a.stop()
  })
  it('nie zwei Durchgänge zugleich ; eine Salve während des Lesens ergibt genau einen mehr', async () => {
    let zugleich = 0, max = 0, n = 0, frei; const tor = () => new Promise((r) => { frei = r }); const { a, wach } = bau([T('d1', [], ['D1'], ['ta'], async () => { n++; max = Math.max(max, ++zugleich); await tor(); zugleich--; return { D1: { n } } })])
    const p = a.wecken(); await ruhe(); for (let i = 0; i < 20; i++) await wach('ta'); frei(); await ruhe(); await ruhe(); frei(); await p; await ruhe(); expect([n, max]).toEqual([2, 1]); a.stop()
  })
  it('ein Fehler: der alte Stand bleibt, wird mit seiner Uhrzeit genannt und von selbst neu gelesen', async () => {
    let kaputt = false; const { a, gib, letzte, wach } = bau([T('q', [], ['Q'], ['ta'], async () => { if (kaputt) throw new Error('Failed to fetch'); return { Q: Date.now() } }), T('d1', ['Q'], ['D1'], [], async (K) => ({ D1: { t: K.Q } }))])
    await a.wecken(); const am = letzte().gelesen; kaputt = true; vi.setSystemTime(am + 60000); await wach('ta')
    expect(letzte().nichtGelesen.map((x) => x.stand)).toEqual([new Date(am).toISOString(), new Date(am).toISOString()]); expect(letzte().werte.get('D1')).toEqual({ t: am })
    kaputt = false; const n = gib.mock.calls.length; vi.advanceTimersByTime(WIEDER_MS[0]); await ruhe(); await ruhe(); await ruhe(); expect(gib.mock.calls.length).toBeGreaterThan(n); expect(letzte().nichtGelesen).toEqual([]); expect(letzte().werte.get('D1').t).toBeGreaterThan(am); a.stop(); await ruhe(); expect(vi.getTimerCount()).toBe(0)
  })
  it('fällt zwischen den beiden Schritten der ersten Öffnung etwas aus, bleibt der Rest „wird gelesen“, bis er da ist: nie eine falsche 0', async () => {
    const gibAusfall = vi.fn(), weg = async () => { throw Object.assign(new Error('Failed to fetch: nur die Kopie des Geräts'), { kopie: ['state:a'] }) }
    const { a, gib, letzte } = bau([T('eins', [], ['D1', 'D2', 'Z_kern'], ['ta']), T('zahlen', [], ['ZAHLEN'], ['tb'], weg), T('faelle_a', ['D1'], ['FAELLE'], ['ta'])], { gibAusfall, inZweiZeiten: () => true })
    await a.wecken(); expect(gib.mock.calls[0][0]).toMatchObject({ erst: true, lesung: null }); expect(gib.mock.calls[0][0].nichtGelesen).toContainEqual({ was: 'Fälle', grund: 'wird gelesen' })
    const ng = gibAusfall.mock.calls[0][0].nichtGelesen; expect(ng).toContainEqual({ was: 'Fälle', grund: 'wird gelesen' }); expect(ng.filter((x) => x.was === 'Zahlen der Stadt')).toMatchObject([{ grund: 'keine Antwort vom Server' }])
    expect(letzte().erst).toBeUndefined(); expect(JSON.stringify(letzte().nichtGelesen)).not.toMatch(/wird gelesen/); a.stop()
  })
  it('der Server fällt MITTEN im Durchgang aus: sofort gesagt, nicht erst am Ende ; schon ein einzelner Schlüssel lässt nachfragen, ob der Server antwortet (buehne.js)', async () => {
    let keys = ['state:a'], tor = null; const gibAusfall = vi.fn(), kaputt = (k) => { throw Object.assign(new Error('Failed to fetch: nur die Kopie des Geräts'), { kopie: k }) }
    const { a, letzte, wach } = bau([T('zahlen', [], ['ZAHLEN'], ['ta'], async () => (tor ? kaputt(keys) : { ZAHLEN: 1 })), T('d1', ['ZAHLEN'], ['D1'], [], async () => ({ D1: 1 })), T('langsam', [], ['L'], ['ta'], async () => { if (tor) await tor; return { L: 1 } })], { gibAusfall })
    await a.wecken(); expect(gibAusfall).not.toHaveBeenCalled(); expect(letzte().weg).toBe(false); let auf; tor = new Promise((r) => { auf = r }); await wach('ta'); await ruhe(); expect(gibAusfall.mock.calls.at(-1)[0]).toMatchObject({ weg: true, nichtGelesen: [{ was: 'Zahlen der Stadt', grund: 'keine Antwort vom Server' }] }); auf(); await ruhe(); await ruhe()
    keys = ['a', 'b', 'c', 'd', 'e']; tor = Promise.resolve(); await wach('ta'); await ruhe(); await ruhe(); expect(gibAusfall.mock.calls.at(-1)[0].weg).toBe(true); expect(letzte().weg).toBe(true); tor = null; await wach('ta'); await ruhe(); await ruhe(); expect(letzte()).toMatchObject({ weg: false, nichtGelesen: [] }); a.stop()
  })
  it('die Bausteine laden nicht: gesagt, ohne Uhrzeit zu erfinden ; der nächste Versuch gelingt', async () => {
    let da = false; const fehler = vi.spyOn(console, 'error').mockImplementation(() => {}), { a, gib, letzte } = bau([], { teile: async () => { if (!da) throw new Error('chunk'); return { teile: [T('d1', [], ['D1'], [])], fehler: [] } } })
    await a.wecken(); expect(gib.mock.calls[0][0]).toMatchObject({ gelesen: null, nichtGelesen: [{ was: 'Neue Daten' }] }); da = true; await a.wecken(); expect(letzte().nichtGelesen).toEqual([]); expect(letzte().werte.has('D1')).toBe(true); a.stop(); fehler.mockRestore()
  })
})

describe('bühne', () => {
  const voll = (x = 1) => new Map([...START_BRAUCHT, ...STUECKE.map((k) => 'Z_' + k)].map((n) => [n, { n }]).concat([ ['D1', { x, t: '1.250,50 € offen' }], ['BAU', { geheim: 1 }]]))
  function welt({ letzte = null, wer = 'konto-1', k = 'gf', werJetzt, lebt, netzDa, rechte } = {}) {
    const W = { bilder: [], post: [], G: null, zu: vi.fn(), holen: vi.fn(async () => letzte), ablegen: vi.fn(async () => null) }, A = W.A = { wecken: vi.fn(async () => {}), tabellen: async () => ['schichten'], stop: vi.fn() }; W.H = { zustand: () => ({ netz: W.netz || 'live' }), stop: vi.fn() }
    W.B = buehneNeu({ antrieb: (o) => { W.G = o; return A }, horcher: (o) => { W.HO = o; return W.H }, letzte: { holen: W.holen, ablegen: W.ablegen }, ursprung: 'https://a.de', wer, ...(werJetzt ? { werJetzt } : {}), ...(lebt ? { lebt } : {}), ...(netzDa ? { netzDa } : {}), ...(rechte ? { rechte } : {}), ich: { k, darf: [k] }, mensch: { name: 'Geschäftsführung', darf: true }, zeige: (b) => W.bilder.push(b), schliessen: W.zu })
    W.fenster = { PSBUEHNE: {}, postMessage: (d, o) => { expect(o).toBe('https://a.de'); W.post.push(d) } }; W.el = { contentWindow: W.fenster }; W.B.rahmenSetzen(W.el)
    W.von = (art, x) => W.B.nachricht({ origin: 'https://a.de', source: W.fenster, data: { fragt: 1, ...x, von: 'josan-planspiel', art } }); W.b = () => W.bilder.at(-1); W.art = (a) => W.post.filter((d) => d.art === a); W.pass = (werte, gelesen, ng = []) => { W.G.arbeitet(true); W.G.gib({ gelesen, werte, nichtGelesen: ng, lesung: { gelesen, fehlt: [] } }); W.G.arbeitet(false) }; return W
  }
  const L3 = (k, geld = true, tank = geld) => JSON.stringify({ x: 1, profil: { liste: [], ich: { k, darf: [k], geld, tank } } }), L = { d1: 'a', d2: 'b', d3: L3('gf'), gelesen: 11000 }
  it('zwilling:ruhe_1224: nur « an » gibt der Seite ruhe ; sonst fehlt es ganz, auch wenn die letzte Lesung es noch trug', async () => {
    const lauf = async (karte) => {
      schalterLeserSetzen(() => karte); sitzungVergessen(); const W = welt({ letzte: { ...L, d3: JSON.stringify({ ...JSON.parse(L.d3), ruhe: true }) } }); await W.B.los(); W.von('bereit'); const alt = W.art('stand').at(-1); W.pass(voll(), 50000)
      const neu = W.art('stand').at(-1); expect(neu).not.toBe(alt); W.B.stop(); return [alt, neu].map((m) => JSON.parse(m.d3).ruhe)
    }
    try { expect(await lauf({ 'zwilling:ruhe_1224': 'an' })).toEqual([true, true]); expect(await lauf({})).toEqual([undefined, undefined]); expect(await lauf({ 'zwilling:ruhe_1224': 'aus' })).toEqual([undefined, undefined]) } finally { schalterLeserSetzen(null) }
  })
  it('zwilling:dossier_1225: nur « an » gibt der Seite dossier1225 ; sonst fehlt es ganz, auch wenn die letzte Lesung es noch trug', async () => {
    const lauf = async (karte) => {
      schalterLeserSetzen(() => karte); sitzungVergessen(); const W = welt({ letzte: { ...L, d3: JSON.stringify({ ...JSON.parse(L.d3), dossier1225: true }) } }); await W.B.los(); W.von('bereit'); const alt = W.art('stand').at(-1); W.pass(voll(), 50000)
      const neu = W.art('stand').at(-1); expect(neu).not.toBe(alt); W.B.stop(); return [alt, neu].map((m) => JSON.parse(m.d3).dossier1225)
    }
    try { expect(await lauf({ 'zwilling:dossier_1225': 'an' })).toEqual([true, true]); expect(await lauf({})).toEqual([undefined, undefined]); expect(await lauf({ 'zwilling:dossier_1225': 'aus' })).toEqual([undefined, undefined]) } finally { schalterLeserSetzen(null) }
  })
  it('zwilling:zeitfilm_1225: nur « an » gibt der Seite zeitfilm1225 ; sonst fehlt es ganz, auch wenn die letzte Lesung es noch trug', async () => {
    const lauf = async (karte) => {
      schalterLeserSetzen(() => karte); sitzungVergessen(); const W = welt({ letzte: { ...L, d3: JSON.stringify({ ...JSON.parse(L.d3), zeitfilm1225: true }) } }); await W.B.los(); W.von('bereit'); const alt = W.art('stand').at(-1); W.pass(voll(), 50000)
      const neu = W.art('stand').at(-1); expect(neu).not.toBe(alt); W.B.stop(); return [alt, neu].map((m) => JSON.parse(m.d3).zeitfilm1225)
    }
    try { expect(await lauf({ 'zwilling:zeitfilm_1225': 'an' })).toEqual([true, true]); expect(await lauf({})).toEqual([undefined, undefined]); expect(await lauf({ 'zwilling:zeitfilm_1225': 'aus' })).toEqual([undefined, undefined]) } finally { schalterLeserSetzen(null) }
  })
  it('zwilling:leitstand_1226: nur « an » gibt der Seite leitstand1226 ; sonst fehlt es ganz, auch wenn die letzte Lesung es noch trug', async () => {
    const lauf = async (karte) => {
      schalterLeserSetzen(() => karte); sitzungVergessen(); const W = welt({ letzte: { ...L, d3: JSON.stringify({ ...JSON.parse(L.d3), leitstand1226: true }) } }); await W.B.los(); W.von('bereit'); const alt = W.art('stand').at(-1); W.pass(voll(), 50000)
      const neu = W.art('stand').at(-1); expect(neu).not.toBe(alt); W.B.stop(); return [alt, neu].map((m) => JSON.parse(m.d3).leitstand1226)
    }
    try { expect(await lauf({ 'zwilling:leitstand_1226': 'an' })).toEqual([true, true]); expect(await lauf({})).toEqual([undefined, undefined]); expect(await lauf({ 'zwilling:leitstand_1226': 'aus' })).toEqual([undefined, undefined]) } finally { schalterLeserSetzen(null) }
  })
  it('zwilling:team_1225: nur « an » gibt der Seite team1225 ; sonst fehlt es ganz, auch wenn die letzte Lesung es noch trug', async () => {
    const lauf = async (karte) => {
      schalterLeserSetzen(() => karte); sitzungVergessen(); const W = welt({ letzte: { ...L, d3: JSON.stringify({ ...JSON.parse(L.d3), team1225: true }) } }); await W.B.los(); W.von('bereit'); const alt = W.art('stand').at(-1); W.pass(voll(), 50000)
      const neu = W.art('stand').at(-1); expect(neu).not.toBe(alt); W.B.stop(); return [alt, neu].map((m) => JSON.parse(m.d3).team1225)
    }
    try { expect(await lauf({ 'zwilling:team_1225': 'an' })).toEqual([true, true]); expect(await lauf({})).toEqual([undefined, undefined]); expect(await lauf({ 'zwilling:team_1225': 'aus' })).toEqual([undefined, undefined]) } finally { schalterLeserSetzen(null) }
  })
  it('wer was darf, reist mit den Daten: schon in der Stadt von vorher, und immer nach dem Stand von jetzt', async () => {
    let R = { lesen: true, simulieren: true }; const W = welt({ letzte: L, rechte: () => R }), r = () => JSON.parse(W.art('stand').at(-1).d3).planspielRechte; await W.B.los(); W.von('bereit'); expect(r()).toEqual(R); R = { lesen: true, simulieren: false }; W.pass(voll(), 50000); expect(r()).toEqual(R); W.B.stop()
    const O = welt({ letzte: L }); await O.B.los(); O.von('bereit'); expect(JSON.parse(O.art('stand').at(-1).d3)).not.toHaveProperty('planspielRechte'); O.B.stop()
  })
  it('gelesen wird sofort, wenn nichts da ist ; eine Stadt von vorher steht zuerst, höchstens 5 Sekunden lang', async () => {
    const leer = welt(); await leer.B.los(); expect(leer.A.wecken).toHaveBeenCalledTimes(1); leer.B.stop()
    const W = welt({ letzte: L }); await W.B.los(); W.von('bereit'); expect(W.A.wecken).not.toHaveBeenCalled(); vi.advanceTimersByTime(4999); expect(W.A.wecken).not.toHaveBeenCalled(); vi.advanceTimersByTime(1); expect(W.A.wecken).toHaveBeenCalledTimes(1); W.B.stop()
    const lahm = welt(); lahm.holen.mockImplementation(() => new Promise(() => {})); const g = lahm.B.los(); vi.advanceTimersByTime(2500); await g; expect(lahm.A.wecken).toHaveBeenCalledTimes(1); lahm.B.stop()   // die Datenbank schweigt: gelesen wird trotzdem
  })
  it('„bereit“ bekommt die letzte Lesung mit ihrer Uhrzeit, dann das Direkte ; danach nur, was neu ist', async () => {
    const W = welt({ letzte: L }); await W.B.los(); expect(W.b()).toMatchObject({ phase: 'laden', src: SEITE + '?n=1' }); expect(W.A.wecken).not.toHaveBeenCalled(); expect(W.post).toEqual([]); W.G.fortschritt(1, 2); expect(W.b().anteil).toBe(0); W.von('bereit'); expect(W.post.map((d) => d.art)).toEqual(['puls', 'stand']); expect(W.post[1]).toEqual({ von: 'josan-app', art: 'stand', quelle: 'letzte', gelesen: '1970-01-01T00:00:11.000Z', d1: 'a', d2: 'b', d3: L3('gf'), nichtGelesen: [] })
    expect(W.HO).toBeUndefined(); W.von('gezeigt'); expect(W.A.wecken).toHaveBeenCalledTimes(1); await vi.advanceTimersByTimeAsync(0); expect(W.HO).toBeDefined(); expect(W.b().phase).toBe('seite'); W.pass(voll(), 50000); const s = W.art('stand').at(-1); expect(s).toMatchObject({ quelle: 'direkt', gelesen: '1970-01-01T00:00:50.000Z' }); expect(JSON.stringify(s)).not.toContain('geheim'); expect(JSON.parse(s.d1)).toEqual({ x: 1, t: '1.250,50 € offen' }); expect(Object.keys(JSON.parse(s.d3)).sort()).toEqual(['betr', 'bew', 'einst', 'ged', 'kern', 'kom', 'profil', 'zeit']); expect(W.art('autopilot').at(-1)).toMatchObject({ lesung: { gelesen: 50000 }, mensch: { darf: true } })
    W.pass(voll(2), 60000, [{ was: 'Motoren' }]); const t = W.art('stand').at(-1); expect(Object.keys(t).filter((k) => /^d\d$/.test(k))).toEqual(['d1']); expect(t.nichtGelesen).toEqual([{ was: 'Motoren' }]); W.B.stop(); expect(W.H.stop).toHaveBeenCalled(); expect(vi.getTimerCount()).toBe(0)
  })
  it('aus dem Worker kommen die Blöcke als Text: die Seite bekommt Zeichen für Zeichen dasselbe, mit und ohne Recht auf Beträge, auch wenn ein Stück fehlt', async () => {
    const welten = [['ganz', () => {}], ['ohne ged und kom', (m) => { m.delete('Z_ged'); m.delete('Z_kom') }], ['einst zu', (m) => m.set('Z_einst', null)], ['entschieden', (m) => m.set('ENTSCHIEDEN', { a: ['5,00 €'] })], ['andere Liste', (m) => { m.delete('Z_bew'); m.set('D1', { ma: [{ n: 'B' }], bs: [], o: [] }) }]]
    for (const k of ['gf', 'el']) for (const [name, f] of welten) {
      const d1 = { x: 1, ma: [{ n: 'A „x“' }], bs: [{ n: 'BS 1', weg: undefined }], o: [{ a: 'v', n: 'Bus' }], t: '1.250,50 € offen' }, erst = voll(); erst.set('D1', d1).set('Z_profil', { liste: [['gf', 1]] }); const dann = new Map(erst); f(dann)
      const lauf = async (form) => { const W = welt({ k, wer: `${k} ${name} ${form}` }); await W.B.los(); W.von('bereit'); const M = new Werte(); for (const [i, m] of [erst, dann].entries()) { if (form) for (const n of [...M.keys()]) if (!m.has(n)) M.delete(n); if (form) for (const [n, w] of m) M.set(n, auspacke(packe(n, w))); W.pass(form ? M : m, 50000 + i, m === dann ? [{ was: 'Motoren' }] : []) } W.B.stop(); return W.art('stand') }
      const alt = await lauf(false), neu = await lauf(true); expect(neu, `${k} ${name}`).toEqual(alt); expect(alt).toHaveLength(2)
    }
  })
  it('die Seite bittet um eine ältere Woche oder die Wirkung: nur dieser Teil ; ohne Wunsch: alles neu ; eine Seite, die nicht bitten kann, bekommt einmal alles', async () => {
    const W = welt(); await W.B.los(); W.von('bereit'); W.pass(voll(), 5); W.von('gezeigt'); W.A.wecken.mockClear(); W.von('lesen', { verlaufAb: '2026-12-01' }); W.von('lesen', { wirkung: 1 }); W.von('lesen'); expect(W.A.wecken.mock.calls).toEqual([[new Set(['verlauf-ab:2026-12-01'])], [new Set(['einst-wirkung'])], []])
    W.von('gezeigt'); expect(W.A.wecken).toHaveBeenCalledTimes(3); W.von('gezeigt', { fragt: undefined }); W.von('gezeigt', { fragt: undefined }); expect(W.A.wecken).toHaveBeenCalledTimes(4); expect(W.A.wecken.mock.calls[3]).toEqual([new Set(['verlauf-ab:', 'einst-wirkung'])])
  })
  it('Server weg, Netz da: die alte Lesung behält ihre Uhrzeit, der Puls sagt „nicht verbunden“ NACH dem Stand, und sagt es wieder richtig, sobald gelesen ist', async () => {
    const W = welt(); await W.B.los(); W.von('bereit'); W.pass(voll(), 50000); W.von('gezeigt'); expect(W.art('puls').at(-1).verbunden).toBe(true)
    W.G.arbeitet(true); W.G.gibAusfall({ nichtGelesen: [{ was: 'Kosten' }], weg: false }); expect(W.art('stand').at(-1)).toMatchObject({ gelesen: '1970-01-01T00:00:50.000Z', nichtGelesen: [{ was: 'Kosten' }] }); expect(W.art('puls').at(-1).verbunden).toBe(true)
    W.G.gibAusfall({ nichtGelesen: [{ was: 'Kosten' }, { was: 'Fälle' }], weg: true }); expect(W.post.at(-1)).toMatchObject({ art: 'puls', verbunden: false }); vi.advanceTimersByTime(PULS_MS); expect(W.art('puls').at(-1).verbunden).toBe(false)
    W.pass(voll(2), 60000); expect(W.post.at(-1)).toMatchObject({ art: 'puls', verbunden: true }); W.B.stop()
  })
  it('„unterbrochen“ steht nur da, wenn nichts mehr antwortet: Kanal zu, aber die App liest → verbunden, jede Minute neu ; danach lange keine Lesung oder kein Netz → unterbrochen', async () => {
    const W = welt(); await W.B.los(); W.von('bereit'); await ruhe(); W.netz = 'unterbrochen'; const P = () => W.art('puls').at(-1)
    W.G.arbeitet(true); expect(P()).toMatchObject({ verbunden: true, netz: 'minute', laeuft: true })   // die erste Lesung läuft noch, der schnelle Kanal ist nicht offen
    W.pass(voll(), 50000); expect(P()).toMatchObject({ verbunden: true, netz: 'minute', laeuft: false })
    vi.advanceTimersByTime(GUT_MS + PULS_MS); expect(P()).toMatchObject({ verbunden: false, netz: 'weg' })
    W.pass(voll(2), 60000); expect(P().netz).toBe('minute'); W.netz = 'live'; W.HO.zustand(); expect(P()).toMatchObject({ verbunden: true, netz: 'live' })
    W.netz = 'offline'; W.G.arbeitet(true); expect(P()).toMatchObject({ verbunden: false, netz: 'weg', laeuft: true }); W.B.stop()
  })
  it('viele Schlüssel fallen auf einem langsamen Gerät: erst wird der Server gefragt ; antwortet er, bleibt die Seite verbunden ; schweigt er, nach 8 s unterbrochen ; antwortet er spät, stimmt es wieder', async () => {
    let antwort; const lebt = vi.fn(() => new Promise((r) => { antwort = r })), W = welt({ lebt }), P = () => W.art('puls').at(-1), aus = { nichtGelesen: [{ was: 'Kosten' }], weg: true }
    await W.B.los(); W.von('bereit'); W.pass(voll(), 50000); W.G.arbeitet(true); W.G.gibAusfall(aus); await ruhe(); expect(lebt).toHaveBeenCalledTimes(1); expect(P()).toMatchObject({ verbunden: true, laeuft: true })
    W.G.gibAusfall(aus); await ruhe(); expect(lebt).toHaveBeenCalledTimes(1); antwort(true); await ruhe(); expect(P().verbunden).toBe(true); expect(W.art('stand').at(-1).nichtGelesen).toEqual([{ was: 'Kosten' }])   // was fehlt, bleibt genannt
    vi.advanceTimersByTime(FRAGE_MS); W.G.gibAusfall(aus); await ruhe(); expect(lebt).toHaveBeenCalledTimes(2); vi.advanceTimersByTime(FRAGE_MS); expect(P()).toMatchObject({ verbunden: false, netz: 'weg' }); antwort(true); await ruhe(); expect(P().verbunden).toBe(true)
    vi.advanceTimersByTime(FRAGE_MS); W.G.gibAusfall(aus); await ruhe(); antwort(false); await ruhe(); expect(P().verbunden).toBe(false); W.pass(voll(2), 60000); expect(P().verbunden).toBe(true)
    W.G.gibAusfall(aus); await ruhe(); W.B.stop(); expect(vi.getTimerCount()).toBe(0)
  })
  it('einmal unterbrochen, dann bleibt nur ein Schlüssel gefallen: antwortet der Server wieder, sagt die Seite es, auch wenn der Durchgang noch etwas Gefallenes nennt', async () => {
    let da = false; const lebt = vi.fn(async () => da), W = welt({ lebt }), P = () => W.art('puls').at(-1), aus = { nichtGelesen: [{ was: 'Kosten' }], weg: true }
    await W.B.los(); W.von('bereit'); W.pass(voll(), 50000); W.G.gibAusfall(aus); await ruhe(); expect(P().verbunden).toBe(false); W.G.gibAusfall(aus); await ruhe(); expect(P().verbunden).toBe(false)
    da = true; W.G.gibAusfall(aus); await ruhe(); expect(P().verbunden).toBe(true); expect(W.art('stand').at(-1).nichtGelesen).toEqual([{ was: 'Kosten' }]); W.B.stop()
  })
  it('erste Öffnung in zwei Schritten: die Stadt steht, aber nur die ganze Lesung wird aufbewahrt', async () => {
    const W = welt(); await W.B.los(); expect(W.G.inZweiZeiten()).toBe(true); W.von('bereit'); const erst = { gelesen: 5, werte: new Map([['D1', {}], ['D2', { wird: 1 }], ['Z_kern', {}]]), nichtGelesen: [{ was: 'Fälle', grund: 'wird gelesen' }], lesung: null, erst: true }; W.G.gib(erst)
    expect(W.art('stand')).toHaveLength(1); expect(W.art('stand')[0].nichtGelesen[0]).toEqual({ was: 'Fälle', grund: 'wird gelesen' }); expect(W.ablegen).not.toHaveBeenCalled(); expect(W.G.inZweiZeiten()).toBe(false)
    W.G.gib({ ...erst, gelesen: 4 }); expect(W.art('stand')).toHaveLength(1); W.pass(voll(), 5); expect(W.art('stand')).toHaveLength(2); expect(W.ablegen).toHaveBeenCalledTimes(1); expect(JSON.stringify(W.art('stand')[1].nichtGelesen)).not.toMatch(/wird gelesen/); W.B.stop()
  })
  it('Wiederöffnen: zuerst die neuen Häuser unter dem alten Rest, der seine Uhrzeit behält ; nichts davon wird aufbewahrt', async () => {
    const haus = (t, o) => ({ bauStand: t, o: o.map((n) => ({ a: 'person', n, u: '', l: [] })), n: {}, h: {}, def: {}, bs: [], ma: [], fz: [], achseBs: [], achseMa: [], bahn: [], bruecke: {} })
    const W = welt({ letzte: { ...L, d1: await packen(JSON.stringify(haus('alt', ['A', 'B']))) } }); await W.B.los(); expect(W.G.inZweiZeiten()).toBe('wieder'); W.von('bereit'); expect(W.art('stand')).toHaveLength(1); const vorher = W.art('stand')[0]
    const erst = (o) => ({ gelesen: 60000, erst: 'wieder', werte: new Map([['D1', haus('neu', o)]]), nichtGelesen: [{ was: 'Fälle', grund: 'wird gelesen' }, { was: 'Zoll' }], lesung: null })
    await W.G.gib(erst(['A'])); expect(W.art('stand')).toHaveLength(1)   // B ist nicht mehr da: die alte Stadt bleibt ganz
    await W.G.gib(erst(['B', 'A'])); const s = W.art('stand')[1]; expect(W.art('stand')).toHaveLength(2); expect(s).toMatchObject({ quelle: 'direkt', nichtGelesen: [{ was: 'Fälle', grund: 'wird gelesen', stand: vorher.gelesen }, { was: 'Zoll' }] })
    expect(JSON.parse(s.d1)).toMatchObject({ bauStand: 'neu', o: [{ n: 'A' }, { n: 'B' }] }); expect(s.d2).toBeUndefined(); expect(s.d3).toBeUndefined(); expect(W.ablegen).not.toHaveBeenCalled()
    W.von('bereit'); expect(W.art('stand')[2]).toMatchObject({ d1: s.d1, d2: vorher.d2, d3: vorher.d3 }); expect(W.G.inZweiZeiten()).toBe('wieder')   // die Seite lädt neu: dieselbe Mischung
    await W.G.gib({ ...erst(['A', 'B']), werte: new Map([['D1', haus('alt', ['A', 'B'])]]) }); expect(W.art('stand')).toHaveLength(4); expect(W.art('stand')[3].d1).toBe(vorher.d1)   // unverändert: derselbe Text
    W.pass(voll(), 70000); expect(W.ablegen).toHaveBeenCalledTimes(1); expect(JSON.stringify(W.art('stand').at(-1).nichtGelesen)).not.toMatch(/wird gelesen/); await W.G.gib(erst(['A', 'B'])); expect(W.art('stand')).toHaveLength(5); W.B.stop()
  })
  const TANK = 'Fahrt am 24.12.2026, 40 km, Vorschlag 12,50 €.', mitTank = () => voll().set('D1', { o: [{ t: '1.250,50 € offen' }, { q: [TANK] }] })
  it('ohne Recht auf Beträge: kein Betrag verlässt den Host, auch nicht in die hinterlegte Lesung', async () => {
    const W = welt({ letzte: null, k: 'el' }); await W.B.los(); expect(W.holen).toHaveBeenCalledTimes(1); W.von('bereit'); expect(W.art('stand')).toEqual([]); W.pass(mitTank(), 5); expect(W.art('stand')).toHaveLength(1); expect(JSON.stringify(W.post)).not.toMatch(/\d\s?€/); expect(W.art('stand')[0].d1).toContain('••• €')
    expect(W.ablegen).toHaveBeenCalledTimes(1); const x = W.ablegen.mock.calls[0][0]; expect([x.d1, x.d2, x.d3].join('')).not.toMatch(/\d\s?€/); expect(JSON.parse(x.d3).profil.ich).toMatchObject({ k: 'el', geld: false, tank: false }); W.B.stop()
    const G = welt({ letzte: null }); await G.B.los(); G.von('bereit'); expect(G.art('stand')).toEqual([]); G.B.stop()   // dasselbe Konto, anderes Profil: nichts von vorher
  })
  it('die eigene hinterlegte Lesung steht sofort da ; die eines anderen Profils oder mit mehr Beträgen nie', async () => {
    const W = welt({ letzte: { ...L, d3: L3('el', false) }, k: 'el' }); await W.B.los(); W.von('bereit'); expect(W.art('stand')[0]).toMatchObject({ quelle: 'letzte', d1: 'a' }); expect(W.A.wecken).not.toHaveBeenCalled(); W.B.stop()
    for (const [k, d3] of [['el', L3('gf')], ['el', L3('vw', false)], ['el', L3('el')], ['el', L3('el', false, true)], ['ad', L3('gf')], ['gf', L3('gf', false)], ['el', '{"x":1}']]) { sitzungVergessen(); const X = welt({ letzte: { ...L, d3 }, k }); await X.B.los(); X.von('bereit'); expect(X.art('stand'), k + d3).toEqual([]); X.B.stop() }
  })
  it('Kraftstoff: nur das Tankgeld der Anfragen', async () => {
    const W = welt({ letzte: L, k: 'kr' }); await W.B.los(); W.von('bereit'); expect(W.art('stand')).toEqual([]); W.pass(mitTank(), 5)
    expect(JSON.parse(W.art('stand')[0].d1)).toEqual({ o: [{ t: '••• € offen' }, { q: [TANK] }] }); expect(JSON.stringify(W.post)).not.toMatch(/1\.250/); W.B.stop()
  })
  it('Administrator: alle Beträge, und seine eigene letzte Lesung', async () => {
    const W = welt({ letzte: { ...L, d3: L3('ad') }, k: 'ad' }); await W.B.los(); expect(W.holen).toHaveBeenCalledTimes(1); W.von('bereit'); expect(W.art('stand')[0]).toMatchObject({ quelle: 'letzte', d1: 'a', d3: L3('ad') }); W.pass(mitTank(), 50000); expect(W.art('stand').at(-1).d1).toContain('1.250,50 €'); W.B.stop()
  })
  it('unlesbar: nicht gezeigt ; das Konto wechselt währenddessen: nicht gezeigt', async () => {
    const W = welt({ letzte: { ...L, d3: 'kaputt' }, k: 'ad' }); await W.B.los(); W.von('bereit'); expect(W.art('stand')).toEqual([]); W.B.stop()
    let jetzt = 'admin'; const X = welt({ letzte: { ...L, d3: L3('ad') }, k: 'ad', wer: 'admin', werJetzt: () => jetzt }); const g = X.B.los(); jetzt = 'konto-2'; await g; X.von('bereit'); expect(X.art('stand')).toEqual([]); X.B.stop()
  })
  it('Regler: für das Profil geschlossen ist etwas anderes als nicht gelesen', async () => {
    const zu = welt({ k: 'el' }); await zu.B.los(); zu.von('bereit'); zu.pass(voll().set('Z_einst', null), 5); expect(zu.art('stand')[0].nichtGelesen).toEqual([{ was: 'Regler', grund: 'für dein Profil nicht sichtbar' }]); zu.B.stop()
    const weg = welt({ k: 'gf' }), w = voll(); w.delete('Z_einst'); await weg.B.los(); weg.von('bereit'); weg.pass(w, 5); expect(weg.art('stand')[0].nichtGelesen).toEqual([{ was: 'Regler' }]); weg.B.stop()
  })
  it('jedes Paket sagt der Seite, wer davor sitzt', async () => {
    for (const k of ['gf', 'ad', 'kr', 'el']) { const W = welt({ k }); await W.B.los(); W.von('bereit'); W.pass(voll(), 5); expect(JSON.parse(W.art('stand')[0].d3).profil.ich).toMatchObject({ k, geld: k === 'gf' || k === 'ad', tank: k !== 'el' }); W.B.stop() }
  })
  it('ohne Wochenplan öffnet die Stadt trotzdem ; eine gute Lesung ersetzt sie, sie selbst ersetzt keine gute und wird nie abgelegt', async () => {
    const arm = () => { const w = voll(); w.delete('Z_kern'); w.set('D1', { x: 1, ohnePlan: 1 }); return w }
    expect(startFehlt(arm())).toEqual(['Z_kern', 'Wochenplan'])
    const W = welt(); await W.B.los(); W.von('bereit'); W.pass(arm(), 5); const n = W.art('stand').length; expect(n).toBeGreaterThan(0); expect(JSON.parse(W.art('stand').filter((x) => x.d1).at(-1).d1).ohnePlan).toBe(1); W.von('gezeigt'); expect(W.b().phase).toBe('seite'); expect(W.ablegen).not.toHaveBeenCalled()
    W.pass(voll(2), 6); expect(JSON.parse(W.art('stand').filter((x) => x.d1).at(-1).d1).ohnePlan).toBeUndefined()
    W.pass(arm(), 7); expect(W.art('stand').at(-1).gelesen).toBe('1970-01-01T00:00:00.006Z'); expect(JSON.parse(W.art('stand').filter((x) => x.d1).at(-1).d1).ohnePlan).toBeUndefined(); W.B.stop()
  })
  it('fehlt etwas Nötiges: nichts gesendet, gesagt ; der nächste gute Durchgang öffnet doch ; fehlt es später, bleibt der Stand und nennt es', async () => {
    const W = welt(), w = voll(); w.delete('D2'); expect(startFehlt(w)).toEqual(['D2']); await W.B.los(); W.von('bereit'); W.pass(w, 5); expect(W.art('stand')).toEqual([]); expect(W.b()).toMatchObject({ phase: 'fehler', grund: 'daten' }); expect(W.b().src).toBeTruthy(); W.pass(voll(), 6); expect(W.b().phase).toBe('laden'); W.von('gezeigt'); expect(W.b().phase).toBe('seite')
    W.G.gib({ gelesen: null, werte: voll(), nichtGelesen: [{ was: 'Neue Daten' }], lesung: null }); expect(W.art('stand').at(-1)).toMatchObject({ gelesen: '1970-01-01T00:00:00.006Z', nichtGelesen: [{ was: 'Neue Daten' }] }); W.B.stop()
  })
  const ohne = (k, x) => { const w = voll(x); w.delete('Z_' + k); return w }, d3 = (W) => JSON.parse(W.art('stand').filter((x) => x.d3).at(-1).d3)
  it('ein Stück fehlt beim Öffnen: die Seite kommt trotzdem, das Stück ist genannt und nie erfunden ; der nächste Durchgang bringt es', async () => {
    for (const k of STUECKE) {
      sitzungVergessen(); const W = welt(); await W.B.los(); W.von('bereit'); W.pass(ohne(k), 5); expect(W.art('stand')).toHaveLength(1); expect(W.b().phase).toBe('laden'); expect(W.art('stand')[0].nichtGelesen).toHaveLength(1); expect(W.art('stand')[0].nichtGelesen[0].stand).toBe(undefined)
      if (k !== 'profil') expect(d3(W)).not.toHaveProperty(k); expect(d3(W).profil.ich).toEqual({ k: 'gf', darf: ['gf'], geld: true, tank: true }); W.pass(voll(), 6); expect(d3(W)[k]).toMatchObject({ n: 'Z_' + k }); expect(W.art('stand').at(-1).nichtGelesen).toEqual([]); W.B.stop()
    }
  })
  it('neu geöffnet und ein Stück fällt aus: sein letzter Wert bleibt mit seiner eigenen Uhrzeit, auch über mehrere Öffnungen ; ein anderes Konto bekommt ihn nie', async () => {
    const W = welt(); await W.B.los(); W.pass(voll(), 42000); W.B.stop()
    for (const um of [90000, 95000]) { const X = welt(); await X.B.los(); X.von('bereit'); X.pass(ohne('bew'), um, [{ was: 'Führung an der nächsten Schicht', grund: 'keine Antwort vom Server' }]); expect(d3(X).bew).toEqual({ n: 'Z_bew' }); expect(X.art('stand').at(-1).nichtGelesen).toEqual([{ was: 'Führung an der nächsten Schicht', grund: 'keine Antwort vom Server', stand: '1970-01-01T00:00:42.000Z' }]); X.B.stop() }
    const Y = welt({ wer: 'konto-2' }); await Y.B.los(); Y.von('bereit'); Y.pass(ohne('bew'), 99000); expect(d3(Y)).not.toHaveProperty('bew'); Y.B.stop()
  })
  it('alte Stücke mit Rängen nur, solange die Listen gleich sind: sonst träfen sie die falsche Person ; kein Recht: nichts Altes', async () => {
    const mit = (w, ma) => w.set('D1', { ma: ma.map((n) => ({ n })), bs: [], o: [] }), G = 'frühere Entscheidungen', K2 = 'Vergleich von Plan und Ergebnis', W = welt(); await W.B.los(); W.von('bereit'); W.pass(mit(voll(), ['A', 'B']), 10000)
    const alt = '1970-01-01T00:00:10.000Z', ng = [{ was: G, stand: alt }, { was: K2, stand: alt }]; W.pass(mit(voll(), ['A', 'B']), 20000, ng); expect(d3(W)).toHaveProperty('ged'); expect(W.art('stand').at(-1).nichtGelesen).toEqual(ng)
    W.pass(mit(voll(), ['Neu', 'A', 'B']), 30000, ng); expect(d3(W)).not.toHaveProperty('ged'); expect(d3(W)).toHaveProperty('kom'); expect(W.art('stand').at(-1).nichtGelesen).toEqual([{ was: G }, { was: K2, stand: alt }])
    W.pass(mit(voll(), ['Neu', 'A', 'B']), 40000, [{ was: K2, grund: 'für dein Profil nicht sichtbar' }]); expect(d3(W)).not.toHaveProperty('kom'); expect(d3(W)).toHaveProperty('ged'); W.B.stop()
  })
  it('Puls: alle 20 s und bei jeder Änderung der Verbindung', async () => {
    const W = welt(); await W.B.los(); W.von('bereit'); await ruhe(); const n = W.art('puls').length; vi.advanceTimersByTime(PULS_MS * 3); expect(W.art('puls').length).toBe(n + 3); W.netz = 'unterbrochen'; W.HO.zustand(); expect(W.art('puls').at(-1)).toMatchObject({ verbunden: false, laeuft: false }); W.B.stop()
  })
  it('wieder geöffnet: sofort der letzte Stand dieser Sitzung, aber nie der eines anderen Kontos', async () => {
    const W = welt(); await W.B.los(); W.pass(voll(), 42000); W.B.stop(); const X = welt(); await X.B.los(); X.von('bereit'); expect(X.art('stand')[0]).toMatchObject({ quelle: 'letzte', gelesen: '1970-01-01T00:00:42.000Z' }); expect(X.A.wecken).not.toHaveBeenCalled(); X.von('gezeigt'); expect(X.A.wecken).toHaveBeenCalledTimes(1); X.B.stop(); const Y = welt({ wer: 'konto-2' }); await Y.B.los(); Y.von('bereit'); expect(Y.art('stand')).toEqual([]); Y.B.stop()
  })
  it('dasselbe Gerät, ein anderes Konto: nichts vom Administrator kommt wieder, auch nicht, wenn er zurückkehrt', async () => {
    const oeffne = async (o) => { const W = welt(o); await W.B.los(); W.von('bereit'); return W }
    const zuerst = async () => { const A = await oeffne({ wer: 'admin', k: 'ad' }); A.pass(mitTank(), 42000); A.B.stop() }
    for (const o of [{ wer: 'konto-2', k: 'el' }, { wer: 'konto-2', k: 'kr' }, { wer: 'konto-2', k: 'ad' }, { wer: 'admin', k: 'el' }, { wer: null, k: 'ad' }]) {
      sitzungVergessen(); await zuerst(); const X = await oeffne(o); expect(X.art('stand'), JSON.stringify(o)).toEqual([]); expect(JSON.stringify(X.post)).not.toMatch(/1\.250|12,50/); X.B.stop()
      const A = await oeffne({ wer: 'admin', k: 'ad' }); expect(A.art('stand')).toEqual([]); A.B.stop()   // der andere hat die Ablage geleert
    }
    sitzungVergessen(); await zuerst(); const A = await oeffne({ wer: 'admin', k: 'ad' }); expect(A.art('stand')[0]).toMatchObject({ quelle: 'letzte' }); A.B.stop()   // Gegenprobe: dasselbe Konto bekommt sie
  })
  it('das Konto wechselt, während gelesen wird (anderer Reiter): Die Lesung wird weder gezeigt noch behalten', async () => {
    for (const danach of ['konto-2', null]) {
      let jetzt = 'admin'; const W = welt({ wer: 'admin', k: 'ad', werJetzt: () => jetzt }); await W.B.los(); W.von('bereit'); jetzt = danach; W.pass(mitTank(), 42000); W.G.gibDran({ dran: { gelesen: 'x', nichtGelesen: [], hand: [] }, faelle: [] }); W.G.gibWege({ um: 'c', l: [{ id: 'fuhrpark:1', von: 'fuhrpark', name: 'x', bruecken: ['fahrzeug'], orte: [], text: 'x', art: 'zu' }], basis: {}, nichtGelesen: null })
      expect(W.art('stand')).toEqual([]); expect(W.art('dran')).toEqual([]); expect(W.art('wege')).toEqual([]); expect(W.zu).toHaveBeenCalled(); W.B.stop(); const X = welt({ wer: 'admin', k: 'ad' }); await X.B.los(); X.von('bereit'); expect(X.art('stand')).toEqual([]); X.B.stop()
    }
  })
  it('das Konto wechselt, die Stadt steht offen: Sie schließt sich spätestens mit dem nächsten Puls', async () => {
    let jetzt = 'admin'; const W = welt({ wer: 'admin', k: 'ad', werJetzt: () => jetzt }); await W.B.los(); W.von('bereit'); W.pass(voll(), 5); W.von('gezeigt'); vi.advanceTimersByTime(PULS_MS); expect(W.zu).not.toHaveBeenCalled(); jetzt = 'konto-2'; vi.advanceTimersByTime(PULS_MS); expect(W.zu).toHaveBeenCalled(); W.B.stop(); expect(vi.getTimerCount()).toBe(0)
  })
  it('ein Weg geht einmal zur Seite: nichts bei „kein Wechsel“ oder „nicht gelesen“, und nach dem Neuladen kein zweites Mal', async () => {
    const W = welt(), l = [{ id: 'fuhrpark:1', von: 'fuhrpark', name: 'x', bruecken: ['fahrzeug'], orte: [], text: 'x', art: 'zu' }]; await W.B.los(); W.von('bereit')
    W.G.gibWege({ um: 'a', l: [], basis: {}, nichtGelesen: null }); W.G.gibWege({ um: 'b', l, basis: {}, nichtGelesen: 'nicht gelesen' }); W.G.gibWege(null); expect(W.art('wege')).toHaveLength(0)
    W.G.gibWege({ um: 'c', l, basis: { geheim: 1 }, nichtGelesen: null }); expect(W.art('wege').map((x) => x.wege)).toEqual([{ um: 'c', l }]); W.von('bereit'); expect(W.art('wege')).toHaveLength(1)
  })
  it('Übergabe: einmal mit Bewegung, nach einem Neuladen nur noch, wo sie liegt', async () => {
    const W = welt(), d = { gelesen: 'x', nichtGelesen: [], hand: [{ id: 'v', von: 'a', nach: 'b' }] }; await W.B.los(); W.von('bereit'); W.G.gibDran({ dran: d, faelle: [] }); expect(W.art('dran').at(-1).dran.h).toHaveLength(1); W.G.gibWege({ um: 'x', l: [1] }); expect(W.post.at(-1)).toMatchObject({ art: 'wege', wege: { l: [1] } }); W.von('bereit'); W.pass(voll(), 9); expect(W.art('dran').at(-1).dran.h).toEqual([]); W.G.gibDran({ dran: { ...d, nichtGelesen: ['Aufgaben'] }, faelle: [] }); expect(W.art('dran').at(-1).dran.h).toEqual([]); W.B.stop()
  })
  it('zurück, neu lesen ; Seite nicht im Build oder stumm: gesagt ; ein Fehler vor dem ersten Bild: gesagt, danach redet die Seite selbst', async () => {
    const still = vi.spyOn(console, 'error').mockImplementation(() => {}), W = welt({ letzte: L }); await W.B.los(); W.B.geladen(W.el); expect(W.b().phase).toBe('laden'); W.von('zurueck'); expect(W.zu).toHaveBeenCalledTimes(1); const n = W.A.wecken.mock.calls.length; W.von('lesen'); expect(W.A.wecken.mock.calls.length).toBe(n + 1); W.von('fehler', { grund: 'x' }); expect(W.b()).toMatchObject({ phase: 'fehler', grund: 'start' }); W.von('gezeigt'); W.von('fehler', { grund: 'y' }); expect(W.b().phase).toBe('seite')
    W.B.geladen({ contentWindow: {} }); expect(W.b()).toMatchObject({ phase: 'fehler', grund: 'seite', src: null }); W.B.stop(); const X = welt(); await X.B.los(); vi.advanceTimersByTime(GEDULD_MS); expect(X.b()).toMatchObject({ phase: 'fehler', grund: 'seite' }); X.B.stop(); still.mockRestore()
  })
  it('Ausfall: die Seite kommt nicht → gesagt, mit der Uhrzeit der letzten Lesung ; beim Netz sofort von selbst, sonst alle 15 s, offline nie', async () => {
    let da = false; const W = welt({ letzte: L, netzDa: () => da }); await W.B.los(); W.B.geladen({ contentWindow: {} }); expect(W.b()).toMatchObject({ phase: 'fehler', grund: 'seite', src: null, stand: 11000 })
    const n = W.bilder.length; await vi.advanceTimersByTimeAsync(WIEDER_SEITE_MS * 4); expect(W.bilder.length).toBe(n)   // offline: kein Flackern
    da = true; W.B.netzWieder(); await ruhe(); expect(W.b()).toMatchObject({ phase: 'laden', src: SEITE + '?n=2' }); W.B.geladen({ contentWindow: {} }); await vi.advanceTimersByTimeAsync(WIEDER_SEITE_MS); expect(W.b()).toMatchObject({ phase: 'laden', src: SEITE + '?n=3' })
    W.B.rahmenSetzen(W.el); W.von('bereit'); W.von('gezeigt'); expect(W.b()).toMatchObject({ phase: 'seite', grund: null }); const m = W.bilder.length; W.B.netzWieder(); await vi.advanceTimersByTimeAsync(WIEDER_SEITE_MS * 2); expect(W.bilder.slice(m).every((b) => b.src === SEITE + '?n=3')).toBe(true); W.B.stop()   // eine gezeigte Stadt wird nie neu geladen
    const X = welt({ netzDa: () => true }); await X.B.los(); X.B.geladen({ contentWindow: {} }); const x = X.bilder.length; X.B.stop(); X.B.netzWieder(); await vi.advanceTimersByTimeAsync(WIEDER_SEITE_MS * 2); expect(X.bilder.length).toBe(x)
  })
})

describe('Leiste der App über dem Rahmen', () => {
  it('die Seite beginnt darunter ; Leiste weg oder hinter dem Rahmen: wieder ganz oben', () => {
    let z = '9800', da = true; const stil = new Map(), el = { eigen: 1, dataset: {}, style: { setProperty: (k, v) => stil.set(k, v), removeProperty: (k) => stil.delete(k) } }, l = { getBoundingClientRect: () => ({ top: 0, bottom: 80, height: 80 }) }; let tick = null; const aus = vi.fn()
    const w = { document: { documentElement: {}, querySelector: () => null, querySelectorAll: () => (da ? [l] : []) }, getComputedStyle: (x) => (x === l ? { zIndex: z, display: 'flex' } : x === el ? { zIndex: '9000' } : { fontSize: '16px' }), setInterval: (f) => { tick = f; return 7 }, clearInterval: aus }
    const ab = bandFolgen(el, w); expect(stil.get('--pfh-oben')).toBe('5rem'); expect(el.dataset.band).toBe('1'); z = '1'; tick(); expect(stil.size).toBe(0); expect(el.dataset.band).toBeUndefined(); z = '9800'; tick(); expect(stil.size).toBe(1); da = false; tick(); expect(stil.size).toBe(0); ab(); expect(aus).toHaveBeenCalledWith(7)
  })
  it('kommt, wächst oder geht eine Leiste, wird vor dem nächsten Bild gemessen, nicht erst mit der Uhr ; anderes im Dokument misst nichts', () => {
    let u = 0, auge = null, gemessen = 0; const zu = vi.fn(), l = { getBoundingClientRect: () => ({ top: 0, bottom: u, height: u }) }, stil = new Map(), el = { dataset: {}, style: { setProperty: (k, v) => stil.set(k, v), removeProperty: (k) => stil.delete(k) } }
    const w = { document: { body: {}, documentElement: {}, querySelector: () => null, querySelectorAll: () => { gemessen++; return u ? [l] : [] } }, getComputedStyle: (x) => (x === l ? { zIndex: '9800', display: 'flex' } : x === el ? { zIndex: '9000' } : { fontSize: '16px' }), setInterval: () => 1, clearInterval: () => {}, MutationObserver: class { constructor(f) { auge = f } observe() {} disconnect() { zu() } } }
    const kn = (ja) => ({ nodeType: 1, matches: () => ja, querySelector: () => null, closest: () => (ja ? {} : null) }), app = kn(false), leiste = kn(true), ab = bandFolgen(el, w); expect(stil.size).toBe(0)
    u = 37; auge([{ target: app, addedNodes: [leiste], removedNodes: [] }]); expect(stil.get('--pfh-oben')).toBe('2.3125rem'); u = 80; auge([{ target: { nodeType: 3, parentElement: leiste }, addedNodes: [], removedNodes: [] }]); expect(stil.get('--pfh-oben')).toBe('5rem')
    const n = gemessen; auge([{ target: app, addedNodes: [kn(false)], removedNodes: [] }]); expect(gemessen).toBe(n); u = 0; auge([{ target: app, addedNodes: [], removedNodes: [leiste] }]); expect(stil.size).toBe(0); ab(); expect(zu).toHaveBeenCalled()
  })
  it('die Zeile der drei Reiter (Chef, 24.12.) bleibt über der Stadt stehen: unter einer Leiste, die Seite darunter ; zu: alles wie vorher', () => {
    let off = 0, da = true, tick = null; const stil = new Map(), zStil = new Map(), zeile = { dataset: {}, style: { setProperty: (k, v) => zStil.set(k, v), removeProperty: (k) => zStil.delete(k) }, getBoundingClientRect: () => ({ height: 62 }) }, l = { getBoundingClientRect: () => ({ top: 0, bottom: off, height: off }) }
    const el = { dataset: {}, style: { setProperty: (k, v) => stil.set(k, v), removeProperty: (k) => stil.delete(k) } }, w = { document: { documentElement: {}, querySelector: (s) => (s === '.zentrale[data-anker="zentrale.zwilling"]' && da ? zeile : null), querySelectorAll: () => (off ? [l] : []) }, getComputedStyle: (x) => (x === l ? { zIndex: '9800', display: 'flex' } : x === el ? { zIndex: '9000' } : { fontSize: '16px' }), setInterval: (f) => { tick = f; return 1 }, clearInterval: () => {} }
    const ab = bandFolgen(el, w); expect(zeile.dataset.oben).toBe(''); expect(zStil.get('--zwl-oben')).toBe('0rem'); expect(stil.get('--pfh-oben')).toBe('3.875rem'); expect(el.dataset.band).toBe('1')
    off = 32; tick(); expect(zStil.get('--zwl-oben')).toBe('2rem'); expect(stil.get('--pfh-oben')).toBe('5.875rem'); off = 0; tick(); expect(stil.get('--pfh-oben')).toBe('3.875rem')
    ab(); expect(zeile.dataset.oben).toBeUndefined(); expect(zStil.size).toBe(0); da = false; const zwei = bandFolgen(el, w); expect(stil.get('--pfh-oben')).toBeUndefined(); zwei()   // ohne das Modul: die Stadt beginnt ganz oben, wie vorher
  })
  it('zwei Leisten untereinander: die Seite beginnt unter der letzten ; eine Leiste weiter unten in der App zählt nicht', () => {
    const el = {}, lage = (...x) => { const l = x.map(([top, bottom]) => ({ getBoundingClientRect: () => ({ top, bottom, height: bottom - top }) })); return { document: { querySelectorAll: () => l }, getComputedStyle: (e) => (e === el ? { zIndex: '9000' } : { zIndex: '9800', display: 'flex' }) } }
    expect(bandUnten(el, lage([0, 56], [56, 112]))).toBe(112); expect(bandUnten(el, lage([56, 112.4], [0, 56]))).toBe(112.4); expect(bandUnten(el, lage([0, 56], [0, 80]))).toBe(80); expect(bandUnten(el, lage([0, 56], [400, 456]))).toBe(56); expect(bandUnten(el, lage([400, 456]))).toBe(0); expect(bandUnten(el, lage())).toBe(0)
  })
})

describe('ringsum: Kopfzeilen und Service Worker', () => {
  it('nur direkt.html und stadt.html dürfen gerahmt werden, und nur von uns ; die abgelegte Seite (h95) bleibt streng', () => {
    const h = lies('public/_headers'), b = h.split(/\n(?=\/)/).map((x) => x.split('\n').filter((z) => z && !z.startsWith('#'))), alle = b.find((x) => x[0] === '/*').join('\n')
    expect(alle).toMatch(/frame-ancestors 'none'/); expect(alle).toMatch(/X-Frame-Options: DENY/)
    const offen = b.filter((x) => x.some((z) => /frame-ancestors 'self'/.test(z))); expect(offen.map((x) => x[0])).toEqual(['/planspiel-fassung/direkt*', '/planspiel-fassung/stadt*'])
    for (const x of offen.map((y) => y.join('\n'))) { expect(x).toMatch(/! Content-Security-Policy\n/); expect(x).toMatch(/! X-Frame-Options\n/); expect(x).toMatch(/connect-src 'self';/); expect(x).toMatch(/X-Frame-Options: SAMEORIGIN/) }
    expect(h.match(/X-Frame-Options: SAMEORIGIN/g).length).toBe(2)
  })
  it('sw.js fasst die direkte Seite nicht an: keine Antwort, nichts abgelegt ; andere Seiten wie gestern', () => {
    const H = {}, ablage = vi.fn(), ctx = { self: { addEventListener: (t, f) => { (H[t] = H[t] || []).push(f) }, location: { origin: 'https://a.de', href: 'https://a.de/sw.js' }, registration: {}, clients: {} }, caches: { open: async () => ({ put: ablage }), match: async () => undefined, keys: async () => [] }, fetch: async () => new Response('x', { headers: { 'content-type': 'text/html' } }), URL, Response, Request, Set, Map, Promise, setTimeout, clearTimeout, console, Date }
    ctx.globalThis = ctx; vm.createContext(ctx); vm.runInContext(lies('public/sw.js'), ctx); const ruf = (p) => { const respondWith = vi.fn((x) => { Promise.resolve(x).catch(() => {}) }); for (const f of H.fetch) f({ request: { method: 'GET', url: 'https://a.de' + p, headers: { get: () => null }, mode: 'navigate' }, respondWith, waitUntil: () => {} }); return respondWith.mock.calls.length }
    for (const p of ['direkt.html?n=1', 'direkt', 'stadt.html', 'stadt', 'direkt-0a1b2c3d.js', 'buehne-0a1b2c3d.js']) expect(ruf('/planspiel-fassung/' + p), p).toBe(0);   // die abgelegte Seite (h95) hat ihre eigenen Regeln : planspiel-fassung-1223/passage-und-seite.test.js
    expect(ruf('/mein_zwilling')).toBe(1); expect(ruf('/planspiel-fassung-laden')).toBe(1)
  })
})
