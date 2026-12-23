// Ein langer Teil, den das erste Bild nicht zeigt (`danach`): Die Stadt ist ohne ihn vollständig da, er folgt; nie „nicht gelesen“, nie eine alte Zahl ohne ihre Uhrzeit.
import { describe, it, expect } from 'vitest'
import { dauerlaufNeu } from '../dauerlauf.js'
import { laufen } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { antriebNeu } from '../../host/antrieb.js'
import { WIRD, GRUND_NEU } from '../oeffnen.js'

const T0 = Date.UTC(2027, 0, 5, 10, 0)
/** ein : der Plan (Tabelle « plan ») ; szenen : lang, je Plan einmal ; szenarien braucht sie ; motor nimmt sie gern ; D1, D2 und Z_kern hängen nicht daran. */
function welt() {
  const W = { plan: 1, jetzt: T0, gerechnet: [], los: [], merk: null, dauer: 60 }
  const rechnung = (plan) => (W.unterwegs && W.unterwegs.plan === plan ? W.unterwegs : W.unterwegs = { plan, p: (async () => { W.gerechnet.push(plan); if (W.warte) await W.warte(); else await new Promise((ok) => setTimeout(ok, W.dauer)); W.merk = plan })() }).p
  const T = (name, braucht, liefert, fn, mehr = {}) => ({ name, braucht, liefert: [liefert], tabellen: [], async rechne(K) { W.los.push(name); return { [liefert]: await fn(K) } }, ...mehr })
  W.teile = [
    T('ein', [], 'EIN', () => ({ plan: W.plan }), { tabellen: ['plan'] }), T('neben', [], 'NEBEN', () => W.plan, { tabellen: ['neben'] }),
    T('szenen', ['EIN'], 'SZERG', async (K) => { if (W.merk !== K.EIN.plan) await rechnung(K.EIN.plan); return 's' + K.EIN.plan }, { danach: (K) => (W.merk === K.EIN.plan ? null : rechnung(K.EIN.plan)) }),
    T('szenarien', ['EIN', 'SZERG'], 'SZENARIEN', (K) => K.SZERG + '/' + K.EIN.plan), T('motor', ['EIN'], 'MOTOREN', (K) => K.EIN.plan + ':' + (K.werte.get('SZERG') || (K.spaet.has('SZERG') ? 'folgt' : 'fehlt')), { gern: ['SZERG'] }),
    T('eins', ['EIN'], 'D1', (K) => K.EIN.plan), T('zwei', ['EIN'], 'D2', (K) => K.EIN.plan), T('drei', ['EIN'], 'Z_kern', (K) => K.EIN.plan),
  ]
  W.bild = (s) => ({ SZERG: s.K.werte.get('SZERG'), SZENARIEN: s.K.werte.get('SZENARIEN'), MOTOREN: s.K.werte.get('MOTOREN'), D1: s.K.werte.get('D1'), spaet: s.spaet || null, offen: s.nichtGelesen.length })
  const da = W.da = []; W.d = dauerlaufNeu({ teile: W.teile, wiederMs: [], ruheMs: 0, danachMs: 5, atmen: null, fenster: false, kontext: async (alt) => kontextNeu({ alt, jetzt: W.jetzt }), fertig: async (s) => { da.push(W.bild(s)); if (W.dabei) await W.dabei(s) } })
  return W
}

describe('direkt · danach', () => {
  it('erste Öffnung: alles ohne die Szenen, dann mit ihnen ; nichts heißt „nicht gelesen“', async () => {
    const W = welt(); await W.d.start()
    expect(W.da).toEqual([
      { SZERG: undefined, SZENARIEN: undefined, MOTOREN: '1:folgt', D1: 1, spaet: ['szenen'], offen: 0 },
      { SZERG: 's1', SZENARIEN: 's1/1', MOTOREN: '1:s1', D1: 1, spaet: null, offen: 0 }])
    expect(W.d.stand().bericht.map((e) => e.zustand)).toEqual(Array(8).fill('fertig'))
  })
  it('derselbe Plan: ein einziger Zustand, die Szenen bleiben', async () => {
    const W = welt(); await W.d.start(); W.da.length = 0; await W.d.start(); expect(W.da).toHaveLength(1); expect(W.da[0]).toMatchObject({ SZERG: 's1', spaet: null }); expect(W.gerechnet).toEqual([1])
  })
  it('neuer Plan: die Szenen von vorher bleiben mit IHRER Uhrzeit stehen, dann kommen die neuen', async () => {
    const W = welt(); await W.d.start(); W.da.length = 0; W.plan = 2; W.jetzt = T0 + 60000; const zeiten = []; W.dabei = (s) => zeiten.push(s.K.zeiten.get('SZERG'))
    await W.d.start(); expect(W.da.map((x) => [x.D1, x.SZERG, x.MOTOREN, x.spaet && x.spaet[0]])).toEqual([[2, 's1', '2:s1', 'szenen'], [2, 's2', '2:s2', null]]); expect(zeiten).toEqual([T0, T0 + 60000])
  })
  it('nach Mitternacht steht keine Szene von gestern da', async () => {
    const W = welt(); await W.d.start(); W.da.length = 0; W.plan = 2; W.jetzt = T0 + 86400000; await W.d.start(); expect(W.da[0]).toMatchObject({ SZERG: undefined, SZENARIEN: undefined, MOTOREN: '2:folgt', offen: 0 }); expect(W.da[1]).toMatchObject({ SZERG: 's2', SZENARIEN: 's2/2' })
  })
  it('eine Änderung geht vor: die Szenen werden nur für den letzten Plan gerechnet und nicht vergessen', async () => {
    const W = welt(); W.dabei = (s) => { if (s.spaet && W.plan === 1) { W.plan = 2; W.d.geaendert(['plan']) } }
    await W.d.start(); expect(W.gerechnet).toEqual([1, 2]); expect(W.da.map((x) => [x.D1, x.SZERG])).toEqual([[1, undefined], [2, undefined], [2, 's2']])
    // auch wenn die Änderung den Plan selbst gar nicht berührt
    const V = welt(); let einmal = false; V.dabei = (s) => { if (s.spaet && !einmal) { einmal = true; V.d.geaendert(['neben']) } }
    await V.d.start(); expect(V.gerechnet).toEqual([1]); expect(V.da[V.da.length - 1]).toMatchObject({ SZERG: 's1', SZENARIEN: 's1/1', spaet: null })
  })
  it('scheitern sie, heißt es wie immer „nicht gelesen“', async () => {
    const W = welt(); W.warte = async () => { await new Promise((ok) => setTimeout(ok, 40)); throw new Error('kaputt') }; await W.d.start(); expect(W.da).toHaveLength(2); expect(W.da[0].offen).toBe(0); expect(W.da[1]).toMatchObject({ SZERG: undefined, SZENARIEN: undefined, offen: 2, MOTOREN: '1:fehlt' })
  })
  it('fertig, bevor der Rest es ist: ein einziger Zustand, wie bisher', async () => {
    const W = welt(); W.dauer = 0; W.teile.push({ name: 'langsam', braucht: ['EIN'], liefert: ['LANGSAM'], tabellen: [], async rechne() { await new Promise((ok) => setTimeout(ok, 40)); return { LANGSAM: 1 } } })
    await W.d.start(); expect(W.da).toHaveLength(1); expect(W.da[0]).toMatchObject({ SZERG: 's1', SZENARIEN: 's1/1', MOTOREN: '1:s1', spaet: null }); expect(W.gerechnet).toEqual([1])
  })
  it('fast fertig: der Durchgang wartet noch kurz, statt zweimal zu liefern', async () => {
    const W = welt(); W.dauer = 30; W.d.halt(); const da = [], d = dauerlaufNeu({ teile: W.teile, wiederMs: [], danachMs: 3000, atmen: null, fenster: false, kontext: async (alt) => kontextNeu({ alt, jetzt: T0 }), fertig: (s) => { da.push(s.spaet || null) } })
    await d.start(); expect(da).toEqual([null])
  })
  it('ohne `spaeter` rechnet ein Durchgang alles, wie bisher', async () => {
    const W = welt(), K = kontextNeu({ jetzt: T0 }), r = await laufen(K, W.teile, { atmen: null }); expect(r.spaet).toEqual([]); expect(K.MOTOREN).toBe('1:s1')
  })
  it('die Seite: zuerst „wird gelesen“, bei einem neuen Plan „wird nachgerechnet“ mit der alten Uhrzeit, am Ende nichts ; der halbe Zustand wird nicht abgelegt', async () => {
    const W = welt(), da = []
    const A = antriebNeu({ teile: async () => ({ teile: W.teile, fehler: [] }), kontext: async (alt) => kontextNeu({ alt, jetzt: W.jetzt }), gib: (p) => { da.push([p.nichtGelesen, !!p.halb]) }, wiederMs: [], danachMs: 5, fenster: false, atmen: null, messung: () => {} })
    await A.wecken(); expect(da).toEqual([[[{ was: 'Simulationen', grund: WIRD }], true], [[], false]])
    da.length = 0; W.plan = 2; W.jetzt = T0 + 60000; await A.wecken(); expect(da).toEqual([[[{ was: 'Simulationen', grund: GRUND_NEU, stand: new Date(T0).toISOString() }], true], [[], false]]); A.stop()
  })
})
