// C2-NICHT-GELESEN · 23.12.2026 — eine Lesung, die die App verschluckt (sGet gibt [] zurück), wird nie zu einer 0.
import { describe, it, expect, vi, afterEach } from 'vitest'
import { gefallenHoeren, quellenDer, wortFuer } from '../gefallen.js'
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
  it('auch beim ersten Öffnen nie eine 0: Der Teil fehlt, die Quelle ist genannt, und er kommt von selbst nach', async () => {
    const w = welt(); w.kaputt.add('zwilling_fakten'); const a = await w.lauf(null, T0); expect(a.z.kosten.zustand).toBe('fehler'); expect([a.K.werte.has('KOSTEN'), a.K.werte.has('D1')]).toEqual([false, false]); expect(sagen(a.r.bericht, w.teile, new Map())).toEqual([{ was: 'Fakten des Zwillings', grund: 'keine Antwort vom Server' }])
    const b = await w.lauf(a.K, T0 + 60000, { tabellen: [] }); expect(b.z.kosten.zustand).toBe('fehler'); expect(b.z.chat.zustand).toBe('behalten'); w.kaputt.clear(); const c = await w.lauf(b.K, T0 + 70000, { tabellen: [] }); expect(c.K.D1).toBe('3 offen')
    const d = await w.lauf(c.K, T0 + 80000, { tabellen: [] }); expect(d.r.bericht.every((e) => e.zustand === 'behalten')).toBe(true)
  })
  it('wer nur zur selben Zeit rechnete, rechnet sofort allein noch einmal: Der Schuldige trennt sich, der Nachbar und was von ihm lebt bleiben ganz', async () => {
    const rpc = (K, n) => K.sb.rest.fetch(U + 'rpc/' + n, { method: 'POST', body: '{}' }), warte = (ms) => new Promise((r) => setTimeout(r, ms)), sb = { rest: { fetch: async (u) => new Response('[1]', { status: /ziel/.test(u) ? 500 : 200 }) } }
    const teile = [{ name: 'schuld', braucht: [], liefert: ['A'], tabellen: [], rechne: async (K) => { await warte(5); const r = await rpc(K, 'zwilling_regler_ziel'); return { A: r.ok ? 1 : 0 } } }, { name: 'nachbar', braucht: [], liefert: ['B'], tabellen: [], rechne: async (K) => { await warte(15); await rpc(K, 'zwilling_messung_lesen'); return { B: 1 } } }]
    teile.push({ name: 'haus', braucht: ['B'], liefert: ['C'], tabellen: [], rechne: async (K) => ({ C: K.B }) })
    const K1 = kontextNeu({ sb, jetzt: T0 }), a = await laufen(K1, teile, { atmen: null, gleichzeitig: 3 }), z = Object.fromEntries(a.bericht.map((e) => [e.name, e.zustand])); expect(z).toEqual({ schuld: 'fehler', nachbar: 'fertig', haus: 'fertig' }); expect(a.bericht).toHaveLength(3)
  })
  it('eine Rechnung, die mehrere Teile teilen, verschluckt die Störung: Wer sie übernimmt, gilt nicht als gelesen, allein oder nebeneinander ; der Nachbar bleibt ganz', async () => {
    for (const gleichzeitig of [1, 3]) {
      let zu = true; const sb = { rest: { fetch: async (u) => new Response('[1,2]', { status: zu && /stand/.test(u) ? 500 : 200 }) } }, lies = (K, n) => K.sb.rest.fetch(U + 'rpc/' + n, { method: 'POST', body: '{}' })
      const geteilt = (K) => K.einmal('haus', async () => { const r = await lies(K, 'tagesbericht_stand'); return r.ok ? (await r.json()).length : 0 })
      const teile = ['a', 'b', 'c'].map((name) => ({ name, braucht: [], liefert: [name.toUpperCase()], tabellen: [], rechne: async (K) => ({ [name.toUpperCase()]: await geteilt(K) }) }))
      teile.push({ name: 'nachbar', braucht: [], liefert: ['N'], tabellen: [], rechne: async (K) => ({ N: (await (await lies(K, 'zwilling_regler_ziel')).json()).length }) })
      const K1 = kontextNeu({ sb, jetzt: T0 }), r1 = await laufen(K1, teile, { atmen: null, gleichzeitig }), z1 = Object.fromEntries(r1.bericht.map((e) => [e.name, e.zustand])); expect(z1).toEqual({ a: 'fehler', b: 'fehler', c: 'fehler', nachbar: 'fertig' })
      expect(sagen(r1.bericht, teile, new Map()).map((x) => x.was)).toEqual(['Tagesberichte']); expect(K1.werte.get('N')).toBe(2); expect(K1.ohr).toBe(null)
      zu = false; const K2 = kontextNeu({ sb, jetzt: T0 + 1000, alt: K1 }); await laufen(K2, teile, { atmen: null, gleichzeitig, tabellen: [] }); expect([K2.A, K2.B, K2.C]).toEqual([2, 2, 2])
    }
  })
  it('zwei Schritte: Eine geteilte Rechnung aus dem ersten bringt ihre Lücke nicht stumm in den zweiten', async () => {
    const sb = { rest: { fetch: async () => new Response('x', { status: 500 }) } }, teil = (name) => ({ name, braucht: [], liefert: [name.toUpperCase()], tabellen: [], rechne: async (K) => ({ [name.toUpperCase()]: await K.einmal('haus', async () => ((await K.sb.rest.fetch(U + 'rpc/tagesbericht_stand', { method: 'POST', body: '{}' })).ok ? 1 : 0)) }) })
    const K = kontextNeu({ sb, jetzt: T0 }); await laufen(K, [teil('a')], { atmen: null }); const r = await laufen(K, [teil('b')], { atmen: null }); expect(r.bericht[0].zustand).toBe('fehler'); expect(K.werte.has('B')).toBe(false)
  })
  it('eine Funktion des Servers, die während der Rechnung fällt, zählt auch ohne Erklärung ; « quellen » behält sie selbst und wird nur genannt und nachgelesen', async () => {
    let kaputt = false; const sb = { rest: { fetch: async () => (kaputt ? new Response('x', { status: 500 }) : new Response('[1]')) } }, teil = { name: 'einst', braucht: [], liefert: ['E'], tabellen: [], rechne: async (K) => { const r = await K.sb.rest.fetch(U + 'rpc/zwilling_ablauf_stufen_lesen', { method: 'POST', body: '{}' }); return { E: r.ok ? 1 : 0 } } }
    const lauf = async (alt, t) => { const K = kontextNeu({ sb, jetzt: t, alt }), r = await laufen(K, [teil], { atmen: null }); return { K, e: r.bericht[0] } }
    const a = await lauf(null, T0); kaputt = true; expect((await lauf(a.K, T0 + 1000)).e).toMatchObject({ zustand: 'fehler', grund: 'Stufen der Abläufe: nicht gelesen' })
    teil.sagtSelbst = 'rpc'; expect((await lauf(a.K, T0 + 1000)).e).toMatchObject({ zustand: 'fertig', luecken: ['rpc:zwilling_ablauf_stufen_lesen'] })
  })
  it('eine Funktion, die der Server nicht hat (404), ist keine Störung: genannt, nichts zurückgehalten, nichts im Kreis gelesen', async () => {
    const w = welt(); w.kaputt.add('zwilling_fakten'); w.status = 404; const a = await w.lauf(null, T0); expect(a.z.kosten.zustand).toBe('fertig'); expect(a.z.kosten.luecken).toBeUndefined(); expect(a.r.gefallen).toEqual(['zwilling_fakten'])
  })
  it('die Zahlen der Signale : gefallen, werden sie oben genannt und wieder gelesen', async () => {
    const { teil: signale } = await import('../teile/signale.js'), { wortFuer: wort } = await import('../gefallen.js')
    expect(signale.sagtSelbst).toBe('rpc'); expect(wort('rpc:planspiel_signale_zahlen')).toBe('Zahlen der Signale')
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
it('Bauer « rest »: ein Teil fehlt, sein letzter Wert von heute bleibt stehen ; gestern gilt nicht mehr ; ein entzogenes Recht lässt nichts stehen', async () => {
  const { teil } = await import('../bauer/rest.js'), form = await import('../form/rest.js'), rf = vi.spyOn(form, 'restForm'), K0 = kontextNeu({ jetzt: T0 }); for (const [w, x] of [['D1', { o: [], bahn: [[], [], [0, 0, []]] }], ['KENN', {}], ['IQ', { mitarbeiter: [] }]]) K0.werte.set(w, x)
  const mit = async (gelesen) => { K0.letzte.clear(); if (gelesen) K0.letzte.set('SIGNALE', { wert: { marke: 1 }, gelesen }); try { await teil.rechne(K0) } catch { /* nur was hineingeht, zählt hier */ } return rf.mock.calls.at(-1)?.[0].SIGNALE ?? null }
  expect([await mit(T0 - 60000), await mit(T0 - 86400000), await mit(null)]).toEqual([{ marke: 1 }, null, null]); rf.mockRestore()
  let zu = false; const t = [{ name: 'a', braucht: [], liefert: ['A'], tabellen: ['ta'], rechne: async () => { if (zu) throw Object.assign(new Error('permission denied'), { gesperrt: true }); return { A: 1 } } }], K1 = kontextNeu({ jetzt: T0 }); await laufen(K1, t, { atmen: null }); zu = true; const K2 = kontextNeu({ jetzt: T0 + 1000, alt: K1 }); await laufen(K2, t, { atmen: null }); expect([K2.werte.has('A'), K2.letzte.has('A')]).toEqual([false, false])
})
it('erstes Öffnen, eine Nebensache fällt (Auditmappen): die Karte kommt, die Quelle ist genannt, sie wird nachgelesen ; danach hält der gute Wert ; wer damit rechnet, wartet', async () => {
  let aus = ['state:auditmappen']; const zeuge = () => ({ schau() {}, halt() {}, fuer: (t) => (t.liest ? aus : []) }), teile = [{ name: 'bau', braucht: [], liefert: ['BAU'], tabellen: ['app_state'], liest: 1, rechne: async () => ({ BAU: aus.length ? 'ohne' : 'ganz' }) }, { name: 'haeuser', braucht: ['BAU'], liefert: ['D1'], tabellen: [], rechne: async (K) => ({ D1: K.BAU }) }, { name: 'kosten', braucht: [], liefert: ['KOSTEN'], tabellen: ['app_state'], schluessel: ['state:auditmappen'], liest: 1, rechne: async () => ({ KOSTEN: 1 }) }]
  const lauf = async (alt, t, tabellen = null) => { const K = kontextNeu({ jetzt: t, alt }), r = await laufen(K, teile, { atmen: null, zeuge, tabellen }); return { K, r, z: Object.fromEntries(r.bericht.map((e) => [e.name, e])) } }
  const a = await lauf(null, T0); expect(a.K.D1).toBe('ohne'); expect(a.z.bau.luecken).toEqual(['app_state#state:auditmappen']); expect(a.z.kosten.zustand).toBe('fehler'); expect(sagen(a.r.bericht, teile, new Map())).toEqual([{ was: 'Auditmappen', grund: 'keine Antwort vom Server' }])
  const b = await lauf(a.K, T0 + 1000, []); expect(b.z.bau.zustand).toBe('fertig'); aus = []; const c = await lauf(b.K, T0 + 2000, []); expect([c.K.D1, c.K.luecken.size]).toEqual(['ganz', 0])
  aus = ['state:auditmappen']; const d = await lauf(c.K, T0 + 3000); expect(d.z.bau.zustand).toBe('fehler'); expect(d.K.letzte.get('D1')).toEqual({ wert: 'ganz', gelesen: T0 + 2000 })
  aus = ['state:auditmappen', 'state:conf']; expect((await lauf(null, T0)).z.bau.zustand).toBe('fehler')
})
describe('im Dauerlauf', () => {
  afterEach(() => vi.useRealTimers())
  it('eine Lücke wird nach 10 s von selbst nachgelesen', async () => {
    vi.useFakeTimers({ now: T0 }); const w = welt(); w.kaputt.add('zwilling_fakten'); const D = dauerlaufNeu({ teile: w.teile, kontext: (alt) => kontextNeu({ sb: w.sb, alt }), atmen: async () => {} })
    const a = await D.start(); expect(a.K.werte.has('KOSTEN')).toBe(false); w.kaputt.clear(); await vi.advanceTimersByTimeAsync(10050); expect(D.stand().K.D1).toBe('3 offen'); D.halt(); expect(vi.getTimerCount()).toBe(0)
  })
})
