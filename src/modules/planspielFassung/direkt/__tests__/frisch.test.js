import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { laufen } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { dauerlaufNeu } from '../dauerlauf.js'
import { deckt, schluesselVon, zeugeNeu } from '../frisch.js'
import { leseFehlerMelden, leseFehlerFrei, leseFehlerListe, _leseFehlerVergessen } from '../../../../lib/leseFehler.js'

const J = Date.UTC(2026, 0, 5, 9), M = 60000, warte = (ms) => new Promise((r) => setTimeout(r, ms)), je = (b) => Object.fromEntries(b.map((e) => [e.name, e]))
// Das Lager der App im Kleinen: fällt eine Lesung, kommt still die Kopie, und nur das Register weiß es (lib/storage.js#sGet)
const netz = { aus: () => false, wert: {}, kopie: {}, rufe: 0 }
const lies = async (key) => { netz.rufe++; await warte(1); if (netz.aus(key)) { leseFehlerMelden(key, { status: 503, message: 'aus' }); return netz.kopie[key] ?? null } leseFehlerFrei(key); return (netz.kopie[key] = netz.wert[key]) }
const T = (name, braucht, liefert, tabellen, fn, mehr = {}) => ({ name, braucht, liefert, tabellen, rechne: fn || (async () => Object.fromEntries(liefert.map((w) => [w, name]))), ...mehr })
const teile = () => [
  T('plan', [], ['PLAN'], ['app_state#plan:*'], async () => ({ PLAN: await lies('plan:index') })),
  T('zusagen', [], ['ZUSAGEN'], ['app_state'], async () => ({ ZUSAGEN: await lies('state:conf') }), { schluessel: ['state:conf', 'state:conf2'] }),
  T('foto', [], ['FOTO'], ['app_state'], async () => { await warte(8); return { FOTO: await lies('state:fotos') } }),
  T('still', [], ['STILL'], ['schichten']),
  T('haeuser', ['PLAN'], ['D1'], [], async (K) => ({ D1: { plan: K.PLAN } })), T('rest', ['PLAN'], ['D2'], [], async (K) => ({ D2: K.werte.get('ZUSAGEN') ?? null }), { gern: ['ZUSAGEN'] }),
]
const kaputt = (s) => Object.keys(s).filter((n) => s[n].zustand !== 'fertig')
// 24.12 (Z1) : eine eigene Uhr. Mit der des Rechners rief ein beladener Rechner zu spät, und die Zahl der Nachfragen stimmte nicht ; hier läuft jeder Wecker in seiner Reihenfolge, sofort, gleich wie voll der Rechner ist
beforeEach(() => { vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] }); vi.setTimerTickMode('nextTimerAsync'); _leseFehlerVergessen(); Object.assign(netz, { aus: () => false, wert: { 'plan:index': 'Plan 1', 'state:conf': 'Ja 1', 'state:fotos': 'Bild' }, kopie: {}, rufe: 0 }) })
afterEach(() => { _leseFehlerVergessen(); vi.useRealTimers() })

describe('Kopie des Geräts ist keine Lesung', () => {
  it('Schlüssel und Familien', () => {
    expect([deckt('plan:*', 'plan:index'), deckt('plan:week:05', 'plan:week:*'), deckt('state:conf', 'state:conf2'), deckt('plan:*', 'plan:week:*')]).toEqual([true, true, false, true])
    expect(schluesselVon({ tabellen: ['app_state#state:ln', 'schichten'], schluessel: ['plan:week'] })).toEqual({ namen: ['state:ln', 'plan:week:*'], weit: false }); expect(schluesselVon({ tabellen: ['app_state'] }).weit).toBe(true); expect(schluesselVon({ tabellen: ['app_state'], schluessel: [] }).weit).toBe(false)
  })
  it('alles 503: kein Teil mit Kopie ist „fertig“, die alten Werte bleiben mit IHRER Uhrzeit; ohne den Zeugen wären alle fertig und frisch', async () => {
    const t = teile(), K1 = kontextNeu({ jetzt: J }); await laufen(K1, t); netz.aus = () => true
    const blind = kontextNeu({ jetzt: J + 50 * M, alt: K1 }), b = await laufen(blind, t, { zeuge: null }); expect(kaputt(je(b.bericht))).toEqual([]); expect(blind.zeiten.get('PLAN')).toBe(J + 50 * M)
    const K2 = kontextNeu({ jetzt: J + 50 * M, alt: K1 }), s = je((await laufen(K2, t)).bericht)
    expect(kaputt(s).sort()).toEqual(['foto', 'haeuser', 'plan', 'rest', 'zusagen']); expect(s.plan).toMatchObject({ zustand: 'fehler', kopie: ['plan:index'] }); expect(s.plan.grund).toMatch(/^Failed to fetch/); expect(s.haeuser.zustand).toBe('ausgelassen')
    expect(K2.werte.has('PLAN')).toBe(false); expect(K2.letzte.get('D1')).toEqual({ wert: { plan: 'Plan 1' }, gelesen: J }); expect(K2.zeiten.get('STILL')).toBe(J + 50 * M)
  })
  it('ein einziger Schlüssel fällt: nur wer ihn nennt', async () => {
    netz.aus = (k) => k === 'state:conf'; const t = teile(); t[2].schluessel = ['state:fotos']; const K = kontextNeu({ jetzt: J }), s = je((await laufen(K, t, { gleichzeitig: 6 })).bericht); expect(kaputt(s)).toEqual(['zusagen']); expect(K.werte.get('D1')).toEqual({ plan: 'Plan 1' }); expect(K.werte.get('D2')).toBe(null)
  })
  it('ein Teil, der es selbst sagt, liefert weiter: Nur das eine Feld ist leer', async () => {
    netz.aus = (k) => k === 'state:conf'; const t = teile(); t[1].kopieSelbst = ['state:conf']; const s = je((await laufen(kontextNeu({ jetzt: J }), t.slice(0, 2))).bericht); expect(kaputt(s)).toEqual([])
  })
  it('der Fehler eines anderen Bildschirms färbt nicht die ganze Stadt', async () => {
    leseFehlerMelden('state:auditmappen', { status: 503 }); leseFehlerMelden('state:conf', { status: 503 }); await warte(5)   // vor dem Durchgang; „conf“ liest er selbst neu
    const p = laufen(kontextNeu({ jetzt: J }), teile(), { gleichzeitig: 6 }); await warte(3); leseFehlerMelden('state:dispomsgs', { status: 503 }); const s = je((await p).bericht)
    expect(kaputt(s)).toEqual(['foto'])   // nur der Teil, der nicht sagt, was er liest, und gerade las
  })
  it('die App liest den Schlüssel während des Durchgangs schon wieder: Der Teil hat trotzdem die Kopie genommen', async () => {
    const t = [T('lang', [], ['A'], ['app_state#state:conf'], async () => { netz.aus = () => true; const A = await lies('state:conf'); netz.aus = () => false; await warte(60); leseFehlerFrei('state:conf'); await warte(5); return { A } })]
    expect(je((await laufen(kontextNeu({ jetzt: J }), t)).bericht).lang.kopie).toEqual(['state:conf'])
  })
  it('die Anmeldung ist abgelaufen: alles, was app_state liest', async () => {
    let n = 0; const zeuge = () => zeugeNeu({ sitzung: () => n }), t = teile(); t[0].rechne = async () => { n++; return { PLAN: 'alt' } }
    const s = je((await laufen(kontextNeu({ jetzt: J }), t, { zeuge })).bericht); expect(s.plan.grund).toMatch(/Anmeldung/); expect(s.still.zustand).toBe('fertig')
  })
})
describe('Kopie des Geräts im Dauerlauf', () => {
  const bau = (mehr = {}) => { const st = []; let n = 0; const d = dauerlaufNeu({ teile: teile(), ruheMs: 5, wiederMs: [100000], kontext: async (alt) => kontextNeu({ jetzt: J + n++ * M, alt }), fertig: (s) => st.push(s), ...mehr }); return { d, st } }
  it('Ausfall: die Seite behält ihre Uhrzeit und nennt, was fehlt; Rückkehr: von selbst neu, ohne die Wartezeit', async () => {
    const { d, st } = bau(); await d.start(); expect(st[0].gelesen).toBe(J); expect(st[0].nichtGelesen).toEqual([])
    netz.aus = () => true; await d.start(); expect(st[1].gelesen).toBe(J); expect(st[1].nichtGelesen.find((x) => x.name === 'plan')).toMatchObject({ zustand: 'fehler', zuletzt: J })
    netz.aus = () => false; netz.wert['plan:index'] = 'Plan 2'; await lies('plan:index'); await lies('state:conf'); await warte(20); expect(st).toHaveLength(2)   // noch fehlt ein Schlüssel
    await lies('state:fotos'); await warte(120); expect(st).toHaveLength(3); expect(st[2].nichtGelesen).toEqual([]); expect(st[2].gelesen).toBe(J + 2 * M); expect(st[2].K.werte.get('D1')).toEqual({ plan: 'Plan 2' }); d.halt()
  })
  it('nach einem Teildurchgang, der die Häuser nicht berührt: Der Ausfall fällt nicht hinter die schon gezeigte Uhrzeit zurück (die Seite nimmt keine ältere an)', async () => {
    const { d, st } = bau(); await d.start(); d.geaendert(['schichten']); await warte(60); expect(st[1].gelesen).toBe(J + M); expect(st[1].K.zeiten.get('D1')).toBe(J)
    netz.aus = () => true; await d.start(); expect(st[2].gelesen).toBe(J + M); expect(st[2].K.letzte.get('D1').gelesen).toBe(J); d.halt()
  })
  it('erstes Öffnen im Ausfall: keine Uhrzeit, kein Wert, auch wenn das Gerät eine Kopie hat', async () => {
    netz.kopie = { 'plan:index': 'uralt' }; netz.aus = () => true; const { d, st } = bau(); await d.start(); expect(st[0].gelesen).toBe(null); expect(st[0].K.werte.has('D1')).toBe(false); expect(st[0].nichtGelesen.find((x) => x.name === 'plan').zuletzt).toBe(null); d.halt()
  })
  it('ein Nebenteil fällt aus: Die Uhrzeit der Seite bleibt frisch, der Teil nennt seine eigene', async () => {
    const { d, st } = bau(); await d.start(); netz.aus = (k) => k === 'state:fotos'; await d.start(); expect(st[1].gelesen).toBe(J + M); expect(st[1].nichtGelesen).toMatchObject([{ name: 'foto', zuletzt: J }]); d.halt()
  })
  it('ein kurzer Aussetzer: gleich noch einmal, nicht erst nach zehn Sekunden', async () => {
    const { d, st } = bau(); await d.start(); let n = 0; const teil = (k) => k === 'state:conf' && n++ === 0; netz.aus = teil; const p = d.start(); await warte(4); leseFehlerFrei('state:conf'); await p
    expect(st[1].nichtGelesen.map((x) => x.name)).toContain('zusagen'); await warte(1150); expect(st).toHaveLength(3); expect(st[2].nichtGelesen).toEqual([]); d.halt()
  })
  it('ein Feld, das der Teil selbst „nicht gelesen“ nennt, wird von selbst nachgelesen: sobald der Schlüssel wieder da ist, und sonst nach der Wartezeit', async () => {
    for (const mitRuf of [true, false]) {
      _leseFehlerVergessen(); const t = teile(); t[2].schluessel = ['state:fotos']; t[1] = { ...t[1], kopieSelbst: ['state:conf'], rechne: async () => { const v = await lies('state:conf'); return { ZUSAGEN: netz.aus('state:conf') ? null : v } } }; const { d, st } = bau({ teile: t, wiederMs: [mitRuf ? 100000 : 80] })
      netz.aus = (k) => k === 'state:conf'; await d.start(); expect(st[0].nichtGelesen).toEqual([]); expect(st[0].bericht.find((e) => e.name === 'zusagen')).toMatchObject({ zustand: 'fertig', luecke: ['state:conf'] }); expect(st[0].K.werte.get('ZUSAGEN')).toBe(null)
      netz.aus = () => false; if (mitRuf) await lies('state:conf'); await warte(250); expect(st.at(-1).K.werte.get('ZUSAGEN')).toBe('Ja 1'); expect(st.at(-1).K.werte.get('D2')).toBe('Ja 1'); const n = st.length; await warte(200); expect(st).toHaveLength(n); d.halt()
    }
  })
  it('ein Teil mit einer gehaltenen Quelle wird von selbst noch einmal gefragt, er allein mit seinen Folgen ; ist alles da, ist Ruhe', async () => {
    let gut = false, n = 0, still = 0; const gefragt = [], t = [T('quellen', [], ['Q'], ['app_config'], async (K, { geaendert }) => { n++; gefragt.push(geaendert); return { Q: gut } }, { nochmal: (r) => !r.Q }), T('d1', ['Q'], ['D1'], [], async (K) => ({ D1: K.Q })), T('still', [], ['D2'], ['schichten'], async () => { still++; return { D2: 1 } })]
    const { d, st } = bau({ teile: t, wiederMs: [60] }); await d.start(); await warte(90); gut = true; await warte(250); expect(st.at(-1).K.werte.get('D1')).toBe(true); expect(gefragt.at(-1)).toEqual(['nochmal:quellen']); expect(still).toBe(1); const bis = n; await warte(150); expect(n).toBe(bis); d.halt()
  })
  it('nach einem langen Ausfall fehlt noch eine Quelle: Sie wird nach der kurzen Wartezeit gefragt, nicht nach der langen', async () => {
    let lage = 0; const t = [T('quellen', [], ['Q'], ['app_config'], async () => { if (lage === 0) throw new Error('Failed to fetch'); return { Q: lage++ > 1 } }, { nochmal: (r) => !r.Q })]
    const { d, st } = bau({ teile: t, wiederMs: [40, 40, 100000] }); await d.start(); await warte(250); expect(st).toHaveLength(3); lage = 1; await d.start(); await warte(200); expect(st.at(-1).K.werte.get('Q')).toBe(true); d.halt()
  })
  it('der ganze Server war lange weg: er wird leise gefragt, und sobald er antwortet, wird gelesen ; bei einem einzelnen Schlüssel fragt niemand', async () => {
    let da = false, gefragt = 0; const lebt = async () => { gefragt++; return da }, keys = ['a', 'b', 'c', 'd', 'e'].map((k) => 'state:' + k), viele = (l) => [T('viele', [], ['V'], l.map((k) => 'app_state#' + k), async () => { for (const k of l) await lies(k); return { V: 1 } })]
    netz.aus = () => true; const { d, st } = bau({ teile: viele(keys), wiederMs: [100000], lebt, lebtMs: 30 }); await d.start(); await warte(110); expect(gefragt).toBeGreaterThan(1); expect(st).toHaveLength(1)
    netz.aus = () => false; da = true; await warte(150); expect(st).toHaveLength(2); expect(st[1].nichtGelesen).toEqual([]); const n = gefragt; await warte(100); expect(gefragt).toBe(n); d.halt()
    _leseFehlerVergessen(); netz.aus = () => true; const e = bau({ teile: viele(keys.slice(0, 1)), wiederMs: [100000], lebt, lebtMs: 30 }); await e.d.start(); await warte(100); expect(gefragt).toBe(n); e.d.halt()
  })
  it('kommt der Server mitten im Nachlesen zurück, wird bis zum letzten Teil gefragt, auch wenn nur noch einer fehlt ; antwortet er und nichts heilt, hört das Fragen auf', async () => {
    let gefragt = 0; const kaputt = new Set(['0', '1', '2', '3', '4']), lebt = async () => { gefragt++; return true }, t = [...kaputt].map((n) => T('t' + n, [], ['W' + n], ['tab' + n], async () => { if (kaputt.has(n)) throw new Error('Störung'); return { ['W' + n]: 1 } }))
    const { d, st } = bau({ teile: t, wiederMs: [100000], lebt, lebtMs: 30 }); await d.start(); for (const n of ['0', '1', '2', '3']) kaputt.delete(n); await warte(45); expect(st.at(-1).nichtGelesen.map((x) => x.name)).toEqual(['t4'])
    kaputt.clear(); await warte(80); expect(st.at(-1).nichtGelesen).toEqual([]); const n = gefragt; await warte(80); expect(gefragt).toBe(n); d.halt()
    for (const k of '01234') kaputt.add(k); gefragt = 0; const e = bau({ teile: t, wiederMs: [100000], lebt, lebtMs: 10 }); await e.d.start(); await warte(250); expect(gefragt).toBe(3); expect(e.st).toHaveLength(4); e.d.halt()
  })
  it('der Server fällt schon in der ersten der zwei Zeiten einer Öffnung: auch dann wird leise gefragt, und alles kommt von selbst', async () => {
    let da = false, gefragt = 0; const lebt = async () => { gefragt++; return da }, l = (name, liefert, key, mehr) => T(name, [], [liefert], ['app_state#' + key], async () => ({ [liefert]: await lies(key) }), mehr)
    const t = [l('a', 'D1', 'state:a'), l('b', 'D2', 'state:b'), l('c', 'Z_kern', 'state:c'), l('d', 'D', 'state:d'), l('e', 'E', 'state:e')]; for (const k of 'abcde') netz.wert['state:' + k] = k
    netz.aus = () => true; const { d, st } = bau({ teile: t, wiederMs: [100000], inZweiZeiten: () => true, lebt, lebtMs: 30 }); await d.start(); expect(st.some((s) => s.erst)).toBe(false); expect(st.at(-1).nichtGelesen).toHaveLength(5); await warte(110); expect(gefragt).toBeGreaterThan(1)
    netz.aus = () => false; da = true; await warte(150); expect(st.at(-1).nichtGelesen).toEqual([]); expect(st.at(-1).K.werte.get('D1')).toBe('a'); const n = gefragt; await warte(80); expect(gefragt).toBe(n); d.halt()
    // nur die erste Zeit fällt, die zweite liest schon wieder
    _leseFehlerVergessen(); let n2 = 0; netz.aus = () => ++n2 <= 3; const e = bau({ teile: t, wiederMs: [40], inZweiZeiten: () => true, lebt, lebtMs: 30 }); await e.d.start(); await warte(250); expect(e.st.at(-1).nichtGelesen).toEqual([]); e.d.halt()
  })
  it('ein alter Fehler, den der eigene Leser eines Teils nicht löscht: Die App liest den Schlüssel einmal nach, dann heilt der Teil ; danach ist Ruhe', async () => {
    // „Dokumente“: eine eigene Liste, die gelingt, ohne den Fehler zu löschen ; das Haus fragt das Register und sagt „nicht gelesen“
    const dok = T('dok', [], ['DOK'], ['app_state#state:dokumente'], async () => ({ DOK: leseFehlerListe().some((f) => f.key === 'state:dokumente') ? 'nicht gelesen' : 'Liste' })), alle = [...teile(), dok], gelesen = []
    const { d, st } = bau({ teile: alle, wiederMs: [40], nachlesen: async (k) => { gelesen.push(...k); for (const x of k) await lies(x) } }); leseFehlerMelden('state:dokumente', { status: 503 }); await warte(3)
    await d.start(); expect(st[0].K.DOK).toBe('nicht gelesen'); await warte(150); expect(st.at(-1).K.DOK).toBe('Liste'); expect(gelesen).toEqual(['state:dokumente']); const n = st.length; await warte(120); expect(st.length).toBe(n); d.halt()
  })
  it('… einen Schlüssel, den hier niemand nennt, liest er nicht nach', async () => {
    const gelesen = [], { d, st } = bau({ wiederMs: [20], nachlesen: async (k) => { gelesen.push(...k) } }); leseFehlerMelden('state:fremd', { status: 503 }); await warte(3); await d.start(); await warte(80); expect([gelesen, st.length]).toEqual([[], 1]); d.halt()
  })
  it('nach dem Ende hört niemand mehr zu', async () => { const { d, st } = bau(); netz.aus = () => true; await d.start(); d.halt(); netz.aus = () => false; for (const k of Object.keys(netz.wert)) await lies(k); await warte(30); expect(st).toHaveLength(1) })
  it('ohne Ausfall liest der Durchgang genau so oft wie vorher', async () => { const { d } = bau(); await d.start(); expect(netz.rufe).toBe(3); d.halt() })
})
