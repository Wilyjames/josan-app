import { describe, it, expect, vi } from 'vitest'
import { laufen, betroffen, trifft } from '../lauf.js'
import { kontextNeu, inScheiben } from '../kontext.js'
import { dauerlaufNeu } from '../dauerlauf.js'
import { gleicherWert } from '../vergleich.js'
const J = Date.UTC(2026, 0, 5, 9)
const warte = (ms) => new Promise((r) => setTimeout(r, ms))
const T = (name, braucht, liefert, tabellen, fn, mehr = {}) => ({ name, braucht, liefert, tabellen, rechne: fn || (async () => Object.fromEntries(liefert.map((w) => [w, name]))), ...mehr })
const je = (b) => Object.fromEntries(b.map((e) => [e.name, e]))
describe('laufen, gehärtet', () => {
  it('ein Teil über seiner Frist ist nicht gelesen, sein Signal fällt, die anderen laufen weiter, sein spätes Ergebnis zählt nicht', async () => {
    const K = kontextNeu({ jetzt: J }); let sig
    const { bericht } = await laufen(K, [T('a', [], ['A'], [], async (_k, h) => { sig = h.signal; await warte(80); return { A: 1 } }, { maxMs: 20 }), T('b', ['A'], ['B'], []), T('c', [], ['C'], [])])
    const z = je(bericht); expect(z.a.zustand).toBe('fehler'); expect(z.a.grund).toMatch(/Zeit überschritten/); expect(z.b.zustand).toBe('ausgelassen'); expect(z.c.zustand).toBe('fertig'); expect(sig.aborted).toBe(true)
    await warte(90); expect(K.werte.has('A')).toBe(false)
  })
  it('unabhängige Teile warten zusammen, nie mehr als erlaubt; „allein“ läuft allein; dasselbe Ergebnis wie nacheinander', async () => {
    let jetzt = 0, max = 0, mitAllein = 0; const f = (w, solo) => async () => { jetzt++; max = Math.max(max, jetzt); if (solo) mitAllein = jetzt; await warte(15); if (solo) mitAllein = Math.max(mitAllein, jetzt); jetzt--; return { [w]: w } }
    const teile = () => [...'ABCDE'].map((w) => T(w, [], [w], [], f(w))).concat([T('solo', [], ['S'], [], f('S', true), { allein: true }), T('z', ['A', 'S'], ['Z'], [], async (k) => ({ Z: k.A + k.S }))])
    const K1 = kontextNeu({ jetzt: J }), K3 = kontextNeu({ jetzt: J }); await laufen(K1, teile()); expect(max).toBe(1); max = 0; await laufen(K3, teile(), { gleichzeitig: 3 })
    expect(max).toBe(3); expect(mitAllein).toBe(1); expect(Object.fromEntries([...K3.werte].sort())).toEqual(Object.fromEntries([...K1.werte].sort())); expect(K3.werte.get('Z')).toBe('AS')
  })
  it('misst, wer den Bildschirm anhält', async () => { const { bericht } = await laufen(kontextNeu({ jetzt: J }), [T('schwer', [], ['A'], [], () => { const b = Date.now() + 150; while (Date.now() < b); return { A: 1 } }), T('leicht', [], ['B'], [])]); expect(je(bericht).schwer.stau).toBeGreaterThan(100); expect(je(bericht).leicht.stau).toBeLessThan(100) })
  it('was nicht mehr gelesen wird, bleibt mit SEINER Uhrzeit beiseite, und kommt nicht als frischer Wert zurück', async () => {
    let gut = true; const t = [T('a', [], ['A'], ['ta'], async () => { if (!gut) throw new Error('weg'); return { A: 7 } })], K = kontextNeu({ jetzt: J }); await laufen(K, t); gut = false
    const K2 = kontextNeu({ jetzt: J + 60000, alt: K }); await laufen(K2, t); expect(K2.werte.has('A')).toBe(false); expect(K2.letzte.get('A')).toEqual({ wert: 7, gelesen: J }); expect(K.werte.get('A')).toBe(7)
    gut = true; const K3 = kontextNeu({ jetzt: J + 120000, alt: K2 }); await laufen(K3, t); expect(K3.zeiten.get('A')).toBe(J + 120000); expect(K3.letzte.has('A')).toBe(false)
  })
  it('ein anderer Profil übernimmt nichts', async () => { const K = kontextNeu({ jetzt: J, profil: 'chefin' }); await laufen(K, [T('a', [], ['A'], [])]); const N = kontextNeu({ jetzt: J, profil: 'fuhrpark', alt: K }); expect(N.werte.size + N.letzte.size + N.zeiten.size).toBe(0) })
  it('ein Kreis hält die Kette nicht an', async () => { const { bericht, fehler } = await laufen(kontextNeu({ jetzt: J }), [T('a', ['B'], ['A'], []), T('b', ['A'], ['B'], []), T('c', [], ['C'], [])]); expect(fehler[0]).toMatch(/Kreis/); expect(je(bericht).c.zustand).toBe('fertig'); expect(je(bericht).a.zustand).toBe('ausgelassen') })
  it('app_state Schlüssel für Schlüssel', () => {
    expect(trifft('app_state', 'app_state#state:conf2')).toBe(true); expect(trifft('app_state#state:conf2', 'app_state')).toBe(true); expect(trifft('app_state#state:conf2', 'app_state#state:wa')).toBe(false); expect(trifft('app_state#state:dt_*', 'app_state#state:dt_1')).toBe(true); expect(trifft('app_state', 'app_state_signal')).toBe(false)
    expect([...betroffen([T('a', [], ['A'], ['app_state#x']), T('b', ['A'], ['B'], []), T('c', [], ['C'], ['app_state#y'])], ['app_state#x'])]).toEqual(['a', 'b'])
  })
  it('inScheiben: dieselbe Liste, und der Bildschirm bekommt Luft', async () => { let luft = 0; const aus = await inScheiben([1, 2, 3, 4], (x) => { const b = Date.now() + 8; while (Date.now() < b); return x * 2 }, { ms: 5, atmen: async () => { luft++ } }); expect(aus).toEqual([2, 4, 6, 8]); expect(luft).toBe(4) })
})
describe('K.alle', () => {
  const bank = (zeilen, stoer = () => null) => { const rufe = []; return { rufe, from: (t) => { const q = { ord: null, select: () => q, order: (o) => { q.ord = o; return q }, range: async (a, b) => { rufe.push([t, q.ord, a]); const f = stoer(rufe.length); if (f) return { error: f, status: f.status }; const l = q.ord ? [...zeilen].sort((x, y) => x[q.ord] - y[q.ord]) : zeilen; return { data: l.slice(a, b + 1) } } }; return q } } }
  const viele = Array.from({ length: 2500 }, (_, i) => ({ id: (i * 7) % 2500 }))
  it('mehr als eine Seite: gelesen in fester Ordnung, jede Zeile einmal', async () => { const sb = bank(viele), r = await kontextNeu({ sb, jetzt: J }).alle('t'); expect(r.map((z) => z.id)).toEqual(Array.from({ length: 2500 }, (_, i) => i)); expect(sb.rufe.map((x) => x[1])).toEqual([null, 'id', 'id', 'id']) })
  it('eine Netzpause wird einmal wiederholt, ein Verbot nicht: es heißt gesperrt', async () => {
    const sb = bank([{ id: 1 }], (n) => (n === 1 ? { message: 'Failed to fetch' } : null)); expect(await kontextNeu({ sb, jetzt: J }).alle('t')).toHaveLength(1)
    const zu = bank([], () => ({ message: 'permission denied', code: '42501' })), { bericht } = await laufen(kontextNeu({ sb: zu, jetzt: J }), [T('a', [], ['A'], [], async (k) => ({ A: await k.alle('t') }))]); expect(bericht[0].zustand).toBe('gesperrt'); expect(zu.rufe).toHaveLength(1)
  })
  it('einmal: ein Fehlschlag wird nicht behalten', async () => { let n = 0; const K = kontextNeu({ jetzt: J }), f = async () => { if (++n === 1) throw new Error('x'); return n }; await expect(K.einmal('q', f)).rejects.toThrow('x'); expect(await K.einmal('q', f)).toBe(2); expect(await K.einmal('q', f)).toBe(2) })
})
describe('dauerlaufNeu', () => {
  const bau = (teile, o = {}) => { const st = []; let uhr = J; const d = dauerlaufNeu({ teile, kontext: async (alt) => kontextNeu({ jetzt: (uhr += o.schritt || 1000), alt }), fertig: (s) => { st.push(s) }, ruheMs: 20, ruheMaxMs: 60, wiederMs: [30], ...o.mehr }); return { d, st } }
  it('eine Salve: eine einzige neue Lesung, nur für das Betroffene', async () => {
    let a = 0, b = 0; const { d, st } = bau([T('a', [], ['A'], ['ta'], async () => ({ A: ++a })), T('b', [], ['B'], ['tb'], async () => ({ B: ++b }))]); await d.start(); for (let i = 0; i < 50; i++) d.geaendert(['ta']); await warte(80)
    expect([a, b, st.length, st[1].teilweise]).toEqual([2, 1, 2, true]); expect(st[1].K.zeiten.get('A')).toBeGreaterThan(st[1].K.zeiten.get('B')); d.halt()
  })
  it('ein Dauerregen von Änderungen schiebt die Lesung nicht ewig auf', async () => { let a = 0; const { d } = bau([T('a', [], ['A'], ['ta'], async () => ({ A: ++a }))]); await d.start(); for (let i = 0; i < 20; i++) { d.geaendert(['ta']); await warte(10) } expect(a).toBeGreaterThanOrEqual(2); d.halt() })
  it('nie zwei Durchgänge zugleich; Änderungen währenddessen ergeben genau einen danach', async () => {
    let offen = 0, max = 0, n = 0; const { d, st } = bau([T('a', [], ['A'], ['ta'], async () => { offen++; max = Math.max(max, offen); await warte(60); offen--; return { A: ++n } })]); const p = d.start(); d.start(); await warte(5); for (let i = 0; i < 10; i++) d.geaendert(['ta']); await p; await warte(120)
    expect(max).toBe(1); expect(n).toBe(2); expect(st.at(-1).K.werte.get('A')).toBe(2); d.halt()
  })
  it('nach einem Ausfall von selbst wieder da; bis dahin gesagt, mit der Uhrzeit des letzten Werts', async () => {
    let gut = true, n = 0, m = 0; const { d, st } = bau([T('a', [], ['A'], ['ta'], async () => { if (!gut) throw new Error('503'); return { A: ++n } }), T('b', [], ['B'], [], async () => ({ B: ++m }))]); await d.start(); const erste = st[0].gelesen; gut = false; d.geaendert(['ta']); await warte(40)
    expect(st[1].nichtGelesen).toEqual([{ name: 'a', liefert: ['A'], zustand: 'fehler', grund: '503', zuletzt: erste }]); gut = true; await warte(80); expect(st.at(-1).nichtGelesen).toEqual([]); expect(st.at(-1).K.werte.get('A')).toBe(2); expect(m).toBe(1); d.halt()
  })
  it('keine betroffene Tabelle: kein Durchgang', async () => { const { d, st } = bau([T('a', [], ['A'], ['ta'])]); await d.start(); d.geaendert(['fremd']); await warte(50); expect(st).toHaveLength(1); d.halt() })
  it('nach Mitternacht wird alles neu gelesen', async () => { let b = 0; const { d, st } = bau([T('a', [], ['A'], ['ta']), T('b', [], ['B'], [], async () => ({ B: ++b }))], { schritt: 24 * 3600000 }); await d.start(); d.geaendert(['ta']); await warte(60); expect(b).toBe(2); expect(st[1].teilweise).toBe(false); d.halt() })
  it('halt: nichts wird mehr geliefert, auch der laufende Durchgang nicht', async () => { const { d, st } = bau([T('a', [], ['A'], [], async () => { await warte(40); return { A: 1 } })]); d.start(); await warte(5); d.halt(); await warte(80); expect(st).toEqual([]) })
  it('ohne Kontext (Sitzung weg): gesagt und wieder versucht, danach vollständig', async () => {
    let n = 0; const st = [], f = vi.fn(); const d = dauerlaufNeu({ teile: [T('a', [], ['A'], [])], kontext: async (alt) => { if (++n === 1) throw new Error('keine Sitzung'); return kontextNeu({ jetzt: J, alt }) }, fertig: (s) => { st.push(s); f() }, wiederMs: [20] }); await d.start(); expect(st[0].gescheitert).toBe(true); await warte(80); expect(st[1].K.werte.get('A')).toBe('a'); expect(st[1].teilweise).toBe(false); d.halt()
  })
})
describe('nur was sich wirklich geändert hat', () => {
  it('derselbe Wert: der Rest behält sein Ergebnis, auch über mehrere Stufen; ein neuer Wert läuft durch', async () => {
    let q = { n: 1, stand: 't0' }, b = 0, c = 0; const t = [T('a', [], ['A'], ['ta'], async () => ({ A: { ...q, stand: 't' + Math.random() } }), { egal: ['A.stand'] }), T('b', ['A'], ['B'], [], async (k) => { b++; return { B: k.A.n > 0 } }), T('c', ['B'], ['C'], [], async () => ({ C: ++c }))]
    const K = kontextNeu({ jetzt: J }); await laufen(K, t); const K2 = kontextNeu({ jetzt: J + 1000, alt: K }), z = je((await laufen(K2, t, { tabellen: ['ta'] })).bericht)
    expect(z.a.gleich).toBe(true); expect([z.b.zustand, z.c.zustand, b, c]).toEqual(['behalten', 'behalten', 1, 1]); expect(K2.werte.get('A')).toBe(K.werte.get('A')); expect(K2.zeiten.get('A')).toBe(J + 1000)
    q = { n: 2 }; const K3 = kontextNeu({ jetzt: J + 2000, alt: K2 }), y = je((await laufen(K3, t, { tabellen: ['ta'] })).bericht); expect([b, c]).toEqual([2, 1]); expect(y.b.gleich).toBe(true); expect(K3.werte.get('A').n).toBe(2)
  })
  it('eine geänderte Spur (etwas, das der Teil in der App setzt) rechnet weiter, außer bei nurWert', async () => {
    let spur = 'x', b = 0, c = 0; const t = [T('a', [], ['A'], ['ta'], async () => ({ A: 1 }), { spur: () => spur }), T('b', ['A'], ['B'], [], async () => ({ B: ++b })), T('c', ['A'], ['C'], [], async () => ({ C: ++c }), { nurWert: true })]
    const K = kontextNeu({ jetzt: J }); await laufen(K, t); spur = 'y'; const K2 = kontextNeu({ jetzt: J, alt: K }); await laufen(K2, t, { tabellen: ['ta'] }); expect([b, c]).toEqual([2, 1]); await laufen(kontextNeu({ jetzt: J, alt: K2 }), t, { tabellen: ['ta'] }); expect([b, c]).toEqual([2, 1])
  })
  it('fällt eine Quelle aus und kommt gleich zurück, wird der Rest neu gerechnet; gern ebenso', async () => {
    let gut = true, b = 0; const t = [T('a', [], ['A'], ['ta'], async () => { if (!gut) throw new Error('weg'); return { A: 1 } }), T('b', [], ['B'], [], async (k) => { b++; return { B: k.werte.has('A') } }, { gern: ['A'] })]
    const K = kontextNeu({ jetzt: J }); await laufen(K, t); gut = false; const K2 = kontextNeu({ jetzt: J, alt: K }); await laufen(K2, t, { tabellen: ['ta'] }); expect(K2.werte.get('B')).toBe(false); gut = true; const K3 = kontextNeu({ jetzt: J, alt: K2 }); await laufen(K3, t, { tabellen: [] }); expect(K3.werte.get('B')).toBe(true); expect(b).toBe(3)
  })
  it('ein Teil erfährt, was sich geändert hat, und bekommt seine alten Ergebnisse; beim ersten Mal nichts', async () => { const h = [], t = [T('a', [], ['A'], ['ta', 'tb'], async (_k, x) => { h.push([x.geaendert, x.alt]); return { A: h.length } })], K = kontextNeu({ jetzt: J }); await laufen(K, t); await laufen(kontextNeu({ jetzt: J, alt: K }), t, { tabellen: ['tb', 'fremd'] }); expect(h).toEqual([[null, null], [['tb'], { A: 1 }]]) })
  it('jedes neue Stück kommt sofort, das Unveränderte nicht noch einmal, die Kurzen zuerst', async () => {
    const st = []; let uhr = J, n = 0; const d = dauerlaufNeu({ teile: [T('lang', [], ['L'], ['t'], async () => { await warte(50); return { L: ++n } }), T('kurz', [], ['S'], ['t'], async () => ({ S: ++n })), T('fest', [], ['F'], ['t'], async () => ({ F: 1 }))], gleichzeitig: 1, kontext: async (alt) => kontextNeu({ jetzt: (uhr += 1), alt }), stueck: (s) => st.push(s.name), fertig: () => st.push('ENDE'), ruheMs: 5 })
    await d.start(); d.geaendert(['t']); await warte(120); expect(st.slice(4)).toEqual(['kurz', 'lang', 'ENDE']); d.halt()
  })
  it('gleicherWert: im Zweifel ungleich', () => {
    const k1 = { a: [1, { b: new Map([['x', new Set([1])]]) }], d: new Date(5) }, k2 = { a: [1, { b: new Map([['x', new Set([1])]]) }], d: new Date(5) }; k1.ich = k1; k2.ich = k2; expect(gleicherWert(k1, k2)).toBe(true); k2.a[1].b.get('x').add(2); expect(gleicherWert(k1, k2)).toBe(false)
    expect(gleicherWert({ f: () => 1 }, { f: () => 1 })).toBe(false); expect(gleicherWert({ a: undefined }, { b: undefined })).toBe(false); expect(gleicherWert([1], { 0: 1 })).toBe(false); expect(gleicherWert(NaN, NaN)).toBe(true)
    expect(gleicherWert({ x: { stand: 'a' }, stand: 'a' }, { x: { stand: 'a' }, stand: 'b' }, ['Q.stand'], 'Q')).toBe(true); expect(gleicherWert({ x: { stand: 'offen' } }, { x: { stand: 'erledigt' } }, ['Q.stand'], 'Q')).toBe(false)
  })
})
