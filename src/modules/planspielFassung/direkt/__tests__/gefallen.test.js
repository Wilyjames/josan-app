// C2-NICHT-GELESEN · 23.12.2026 — eine Lesung, die die App verschluckt (sGet gibt [] zurück), wird nie zu einer 0.
import { describe, it, expect, vi, afterEach } from 'vitest'
import { gefallenHoeren, quellenDer, wortFuer, HALTEN_MS } from '../gefallen.js'
import { laufen } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { dauerlaufNeu } from '../dauerlauf.js'
import { sagen } from '../../host/sagen.js'
const U = 'https://x.supabase.co/rest/v1/', T0 = Date.UTC(2026, 11, 23, 8)
/** Ein Client wie der echte: `kaputt` nennt die Schlüssel, die fallen. Der Teil liest wie die App: ein Fehler wird zu []. */
function welt() {
  const w = { kaputt: new Set(), status: 500, text: '{"message":"Störung"}', wert: { 'zwilling_fakten': [1, 2, 3], 'andere_seite': [1] } }
  w.sb = { rest: { fetch: async (u) => { const k = /v1\/([^?]+)/.exec(u)[1]; return w.kaputt.has(k) ? new Response(w.text, { status: w.status }) : new Response(JSON.stringify(w.wert[k])) } } }
  const sGet = async (k) => { const r = await w.sb.rest.fetch(`${U}${k}?select=*`, { method: 'GET' }); return r.ok ? r.json() : [] }
  w.teile = [
    { name: 'kosten', braucht: [], liefert: ['KOSTEN'], tabellen: ['zwilling_fakten'], rechne: async () => ({ KOSTEN: (await sGet('zwilling_fakten')).length }) },
    { name: 'haus', braucht: ['KOSTEN'], liefert: ['D1'], tabellen: [], rechne: async (K) => ({ D1: K.KOSTEN + ' offen' }) },
    { name: 'chat', braucht: [], liefert: ['CHAT'], tabellen: [], rechne: async () => ({ CHAT: (await sGet('andere_seite')).length }) },
  ]
  w.lauf = (alt, jetzt, mehr = {}) => { const K = kontextNeu({ sb: w.sb, jetzt, alt }); return laufen(K, w.teile, { atmen: null, ...mehr }).then((r) => ({ K, r, z: Object.fromEntries(r.bericht.map((e) => [e.name, e])) })) }
  return w
}
describe('eine verschluckte Lesung', () => {
  it('der letzte gute Wert bleibt mit seiner Uhrzeit, statt 0 ; was davon abhängt, wartet mit', async () => {
    const w = welt(), a = await w.lauf(null, T0); expect(a.K.KOSTEN).toBe(3); expect(a.r.gefallen).toEqual([])
    w.kaputt.add('zwilling_fakten'); const b = await w.lauf(a.K, T0 + 60000)
    expect(b.z.kosten).toMatchObject({ zustand: 'fehler', grund: 'Fakten des Zwillings: nicht gelesen' }); expect(b.z.haus.zustand).toBe('ausgelassen'); expect(b.K.werte.has('KOSTEN')).toBe(false); expect(b.K.letzte.get('KOSTEN')).toEqual({ wert: 3, gelesen: T0 })
    // eine Zeile je Quelle, mit der Uhrzeit des Werts, der noch dasteht ; ein eigener Fehler daneben behält seine Zeile
    const wann = new Map([['kosten', T0], ['haus', T0 + 5]]); expect(sagen(b.r.bericht, w.teile, wann)).toEqual([{ was: 'Fakten des Zwillings', grund: 'keine Antwort vom Server', stand: new Date(T0).toISOString() }])
    const mit = [...w.teile, { name: 'signale', braucht: [], liefert: ['SIGNALE'], tabellen: [] }, { name: 'beide', braucht: ['KOSTEN', 'SIGNALE'], liefert: ['D2'], tabellen: [] }], z = sagen([...b.r.bericht, { name: 'signale', zustand: 'fehler', grund: 'Failed to fetch' }, { name: 'beide', zustand: 'ausgelassen', grund: 'es fehlt KOSTEN, SIGNALE' }], mit, wann); expect(z).toHaveLength(3); expect(z[0].was).toBe('Fakten des Zwillings')
    w.kaputt.clear(); const c = await w.lauf(b.K, T0 + 70000, { tabellen: [] }); expect(c.K.D1).toBe('3 offen'); expect(c.z.kosten.zustand).toBe('fertig')
  })
  it('bei der ersten Öffnung kommt die Seite trotzdem, und die Quelle ist genannt ; danach wird sie von selbst nachgelesen', async () => {
    const w = welt(); w.kaputt.add('zwilling_fakten'); const a = await w.lauf(null, T0)
    expect(a.z.kosten).toMatchObject({ zustand: 'fertig', luecken: ['zwilling_fakten'] }); expect(sagen(a.r.bericht, w.teile, new Map())).toEqual([{ was: 'Fakten des Zwillings', grund: 'Zahlen dazu sind unvollständig' }])
    const b = await w.lauf(a.K, T0 + 60000, { tabellen: [] }); expect(b.z.kosten.luecken).toHaveLength(1); expect(b.z.chat.zustand).toBe('behalten')   // ein lückenhafter Wert gilt nie als guter Wert
    w.kaputt.clear(); const c = await w.lauf(b.K, T0 + 70000, { tabellen: [] }); expect(c.K.D1).toBe('3 offen'); expect(c.K.luecken.size).toBe(0); expect(c.z.kosten.luecken).toBeUndefined()
    const d = await w.lauf(c.K, T0 + 80000, { tabellen: [] }); expect(d.r.bericht.every((e) => e.zustand === 'behalten')).toBe(true)
  })
  it('fällt sie länger als HALTEN_MS, lebt die Seite weiter und sagt, was fehlt', async () => {
    const w = welt(), a = await w.lauf(null, T0); w.kaputt.add('zwilling_fakten'); const b = await w.lauf(a.K, T0 + 60000), c = await w.lauf(b.K, T0 + HALTEN_MS + 1000)
    expect(b.z.kosten.zustand).toBe('fehler'); expect(c.z.kosten).toMatchObject({ zustand: 'fertig', luecken: ['zwilling_fakten'] }); expect(c.z.haus.zustand).toBe('fertig')
  })
  it('eine Funktion des Servers, die während der Rechnung fällt, zählt auch ohne Erklärung ; « quellen » behält sie selbst und wird nur genannt und nachgelesen', async () => {
    let kaputt = false; const sb = { rest: { fetch: async () => (kaputt ? new Response('x', { status: 500 }) : new Response('[1]')) } }, teil = { name: 'einst', braucht: [], liefert: ['E'], tabellen: [], rechne: async (K) => { const r = await K.sb.rest.fetch(U + 'rpc/zwilling_ablauf_stufen_lesen', { method: 'POST', body: '{}' }); return { E: r.ok ? 1 : 0 } } }
    const lauf = async (alt, t) => { const K = kontextNeu({ sb, jetzt: t, alt }), r = await laufen(K, [teil], { atmen: null }); return { K, e: r.bericht[0] } }
    const a = await lauf(null, T0); kaputt = true; expect((await lauf(a.K, T0 + 1000)).e).toMatchObject({ zustand: 'fehler', grund: 'Stufen der Abläufe: nicht gelesen' })
    teil.sagtSelbst = 'rpc'; expect((await lauf(a.K, T0 + 1000)).e).toMatchObject({ zustand: 'fertig', luecken: ['rpc:zwilling_ablauf_stufen_lesen'] })
  })
  it('was niemand erklärt und keinen Namen hat (ein anderer Bildschirm der App), hält niemanden auf ; ein Refus oder eine ausgeschaltete Funktion ist keine Störung ; `sagtSelbst` bleibt frei', async () => {
    const w = welt(); let a = await w.lauf(null, T0); w.kaputt.add('andere_seite'); let b = await w.lauf(a.K, T0 + 1000); expect(b.z.chat.zustand).toBe('fertig'); expect(b.r.gefallen).toEqual(['andere_seite']); expect(sagen(b.r.bericht, w.teile, new Map(), null, [], b.r.gefallen)).toEqual([])
    w.kaputt.add('zwilling_fakten'); w.status = 403; b = await w.lauf(a.K, T0 + 1000); expect(b.z.kosten.zustand).toBe('fertig'); expect(b.r.gefallen).toEqual([])
    w.status = 400; w.text = '{"message":"Die Funktion ist ausgeschaltet"}'; b = await w.lauf(a.K, T0 + 1000); expect(b.r.gefallen).toEqual([])
    w.status = 500; w.text = 'kaputt'; w.teile[0].sagtSelbst = true; b = await w.lauf(a.K, T0 + 1000); expect(b.z.kosten).toMatchObject({ zustand: 'fertig' }); expect(b.z.kosten.luecken).toBeUndefined()
  })
  it('eine Öffnung in zwei Schritten: was im ersten fiel, bleibt genannt, bis es wieder antwortet', async () => {
    const lauf = async (wiederGelesen) => {
      let n = 0; const da = [], sb = { rest: { fetch: async () => new Response('[]', { status: n++ ? 200 : 500 }) } }, liest = (K) => K.sb.rest.fetch(U + 'app_state?key=eq.state%3Aconf', {})
      const teil = (name, liefert, rechne = async () => ({})) => ({ name, braucht: [], liefert: [liefert], tabellen: [], rechne: async (K) => ({ [liefert]: 1, ...(await rechne(K)) }) })
      const teile = [teil('d1', 'D1', async (K) => { await liest(K) }), teil('d2', 'D2'), teil('kern', 'Z_kern'), teil('spaet', 'SPAET', async (K) => { if (wiederGelesen) await liest(K) })]
      const d = dauerlaufNeu({ teile, wiederMs: [], atmen: null, fenster: false, zeuge: null, inZweiZeiten: () => true, kontext: async (alt) => kontextNeu({ alt, sb, jetzt: T0 }), fertig: (s) => { da.push([!!s.erst, s.gefallen]) } }); await d.start(); d.halt(); return da
    }
    expect(await lauf(false)).toEqual([[true, ['app_state#state:conf']], [false, ['app_state#state:conf']]]); expect(await lauf(true)).toEqual([[true, ['app_state#state:conf']], [false, []]])
  })
  it('der Client ist nach dem Durchgang der alte ; ein geglückter zweiter Versuch löscht den ersten', async () => {
    let n = 0; const echt = async () => new Response('[]', { status: n++ ? 200 : 503 }), sb = { rest: { fetch: echt } }, h = gefallenHoeren(sb); await sb.rest.fetch(U + 'schichten?select=*', {}); expect(h.seit(0)).toEqual(['schichten']); await sb.rest.fetch(U + 'schichten?select=*', {}); expect(h.seit(0)).toEqual([]); h.ende(); expect(sb.rest.fetch).toBe(echt)
    const tot = { rest: { fetch: async () => { throw new TypeError('Failed to fetch') } } }, g = gefallenHoeren(tot); await expect(tot.rest.fetch(U + 'schichten', {})).rejects.toThrow('Failed'); expect(g.seit(0)).toEqual(['schichten'])
  })
  it('jede Form der Anfrage: ein Schlüssel, viele, das Bündel, eine Tabelle, eine Funktion ; Schreiben zählt nie', () => {
    expect(quellenDer(U + 'app_state?key=eq.state%3Aconf', {})).toEqual(['app_state#state:conf']); expect(quellenDer(U + 'app_state?key=in.("a","b:c")', {})).toEqual(['app_state#a', 'app_state#b:c'])
    expect(quellenDer(U + 'rpc/kv_tabellen_lesen', { method: 'POST', body: '{"p_keys":["state:ln","plan:index"]}' })).toEqual(['app_state#state:ln', 'app_state#plan:index']); expect(quellenDer(U + 'schichten?select=*', {})).toEqual(['schichten'])
    expect(quellenDer(U + 'rpc/zwilling_soll_lesen', { method: 'POST', body: '{}' })).toEqual(['rpc:zwilling_soll_lesen']); for (const f of ['planspiel_gedaechtnis_zahlen', 'planspiel_motoren_lesen_1223', 'planspiel_regler_zahlen', 'planspiel_signale_zahlen', 'planspiel_kom_lesen']) { expect(quellenDer(U + 'rpc/' + f, { method: 'POST', body: '{}' })).toEqual(['rpc:' + f]); expect(wortFuer('rpc:' + f)).toBeTruthy() }
    expect(quellenDer(U + 'rpc/planspiel_fassung_ablegen', { method: 'POST', body: '{}' })).toEqual([]); expect(quellenDer(U + 'app_state', { method: 'POST', body: '{}' })).toEqual([]); expect(quellenDer(U + 'rpc/etwas_speichern', { method: 'POST', body: '{}' })).toEqual([])
    expect([wortFuer('app_state#state:conf2'), wortFuer('app_state#plan:index'), wortFuer('app_state#app:stammdaten'), wortFuer('irgendwas')]).toEqual(['Antworten auf Schichten', 'Wochenplan', 'Stammdaten', null])
  })
  it('was « quellen » selbst weiß, steht in der Liste: nicht gelesen mit seiner Uhrzeit, nicht sichtbar ; ausgeschaltet schweigt', () => {
    expect(sagen([], [], new Map(), null, [{ name: 'Leitstand', zustand: 'nicht_gelesen', gelesenAm: T0 }, { name: 'Regler', zustand: 'kein_recht' }, { name: 'Modelle', zustand: 'aus' }])).toEqual([{ was: 'Leitstand', stand: new Date(T0).toISOString() }, { was: 'Regler', grund: 'für dein Profil nicht sichtbar' }])
  })
})
it('ein Schlüssel von app_state (frisch.js): auch hier eine Zeile je Quelle statt zwanzig', () => {
  const t = (name, braucht = []) => ({ name, braucht, liefert: [name.toUpperCase()], tabellen: [] }), teile = [t('bau'), t('sakra'), t('graph', ['BAU'])]
  const b = [{ name: 'bau', zustand: 'fehler', grund: 'Failed to fetch', kopie: ['state:finanzen'] }, { name: 'sakra', zustand: 'fehler', grund: 'Failed to fetch', kopie: ['state:finanzen'] }, { name: 'graph', zustand: 'ausgelassen', grund: 'es fehlt BAU' }]
  expect(sagen(b, teile, new Map([['bau', T0], ['sakra', T0 - 1000]]))).toEqual([{ was: 'Finanzen', grund: 'keine Antwort vom Server', stand: new Date(T0 - 1000).toISOString() }])
})
describe('im Dauerlauf', () => {
  afterEach(() => vi.useRealTimers())
  it('eine Lücke wird nach 10 s von selbst nachgelesen', async () => {
    vi.useFakeTimers({ now: T0 }); const w = welt(); w.kaputt.add('zwilling_fakten'); const D = dauerlaufNeu({ teile: w.teile, kontext: (alt) => kontextNeu({ sb: w.sb, alt }), atmen: async () => {} })
    const a = await D.start(); expect(a.K.KOSTEN).toBe(0); expect(a.bericht.find((e) => e.name === 'kosten').luecken).toHaveLength(1); w.kaputt.clear(); await vi.advanceTimersByTimeAsync(10050); expect(D.stand().K.D1).toBe('3 offen'); D.halt(); expect(vi.getTimerCount()).toBe(0)
  })
})
