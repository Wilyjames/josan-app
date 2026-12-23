import { describe, it, expect } from 'vitest'
import { ordnen, betroffen, laufen, teilFehler, alleTeile } from '../lauf.js'
import { kontextNeu, montagVon, kwVon, berlin } from '../kontext.js'
const T = (name, braucht, liefert, tabellen, fn) => ({ name, braucht, liefert, tabellen, rechne: fn || (async () => Object.fromEntries(liefert.map((w) => [w, name]))) })
const teile = () => [T('c', ['B'], ['C'], []), T('a', [], ['A'], ['ta']), T('b', ['A'], ['B'], ['tb']), T('x', [], ['X'], ['tx'])]
describe('planspielFassung · direkt · lauf', () => {
  it('ein eiliger Teil kommt vor den kurzen, auch wenn er der längste ist ; ohne „eilig“ wartet er bis zuletzt', async () => {
    const folge = async (eilig) => { const l = [], T = (name, mehr) => ({ name, braucht: [], liefert: [name.toUpperCase()], tabellen: ['a'], async rechne() { l.push(name); return { [name.toUpperCase()]: 1 } }, ...mehr }); await laufen(kontextNeu({}), [T('kurz1'), T('lang', eilig ? { eilig: true } : {}), T('kurz2')], { reihe: new Map([['kurz1', 5], ['kurz2', 6], ['lang', 900]]), atmen: null }); return l }
    expect(await folge(true)).toEqual(['lang', 'kurz1', 'kurz2']); expect(await folge(false)).toEqual(['kurz1', 'kurz2', 'lang'])
  })
  it('rechnet in der Reihenfolge des Bedarfs, nicht der Dateien', () => {
    const { folge, fehler } = ordnen(teile()); expect(fehler).toEqual([]); const n = folge.map((t) => t.name); expect(n.indexOf('a')).toBeLessThan(n.indexOf('b')); expect(n.indexOf('b')).toBeLessThan(n.indexOf('c'))
  })
  it('nennt fehlenden Bedarf, doppelte Lieferung und Kreise', () => {
    expect(ordnen([T('a', ['Z'], ['A'], [])]).fehler[0]).toMatch(/braucht Z/); expect(ordnen([T('a', [], ['A'], []), T('b', [], ['A'], [])]).fehler[0]).toMatch(/zweimal/); expect(ordnen([T('a', ['B'], ['A'], []), T('b', ['A'], ['B'], [])]).fehler[0]).toMatch(/Kreis/)
  })
  it('ein Fehler hält die anderen nicht auf; was daran hängt, ist ausgelassen und nicht null', async () => {
    const K = kontextNeu({ jetzt: Date.UTC(2026, 0, 5, 9) }), t = teile(); t[2].rechne = async () => { throw new Error('nicht lesbar') }
    const { bericht } = await laufen(K, t), z = Object.fromEntries(bericht.map((e) => [e.name, e.zustand])); expect(z).toEqual({ a: 'fertig', b: 'fehler', c: 'ausgelassen', x: 'fertig' }); expect(K.werte.has('C')).toBe(false); expect(K.werte.get('X')).toBe('x')
  })
  it('nach einer Änderung rechnet nur, was davon abhängt', async () => {
    const K = kontextNeu({ jetzt: Date.UTC(2026, 0, 5, 9) }), t = teile(); await laufen(K, t); const nur = betroffen(t, ['tb']); expect([...nur].sort()).toEqual(['b', 'c'])
    const { bericht } = await laufen(K, t, { nur }); expect(bericht.filter((e) => e.zustand === 'behalten').map((e) => e.name).sort()).toEqual(['a', 'x'])
  })
  it('„gern“: kommt vorher, rechnet mit, und sein Fehlen hält nicht auf', async () => {
    const g = { ...T('g', ['A'], ['G'], [], async (k) => ({ G: k.werte.has('B') ? 'mit' : 'ohne' })), gern: ['B', 'NIEMAND'] }, t = [g, ...teile()]
    const { folge, fehler } = ordnen(t), n = folge.map((x) => x.name); expect(fehler).toEqual([]); expect(n.indexOf('b')).toBeLessThan(n.indexOf('g')); expect([...betroffen(t, ['tb'])].sort()).toEqual(['b', 'c', 'g'])
    const K = kontextNeu({}); await laufen(K, t); expect(K.G).toBe('mit'); t.find((x) => x.name === 'b').rechne = async () => { throw new Error('weg') }; await laufen(K, t); expect(K.G).toBe('ohne'); expect(teilFehler({ ...g, gern: 'B' })).toEqual(['gern ist keine Liste'])
  })
  it('ein vergessener Bedarf fällt sofort auf', async () => { const K = kontextNeu({}); const { bericht } = await laufen(K, [T('a', [], ['A'], [], async (k) => ({ A: k.BAU }))]); expect(bericht[0].grund).toMatch(/K\.BAU ist nicht da/) })
  it('Tag, Montag und Kalenderwoche kommen aus der Uhr der Lesung (Berlin)', () => {
    expect(berlin(Date.UTC(2026, 11, 22, 23, 30))).toEqual({ tag: '2026-12-23', uhr: '00:30' }); expect(montagVon('2026-12-27')).toBe('2026-12-21'); expect(kwVon('2026-12-23')).toBe(52); expect(kwVon('2027-01-01')).toBe(53)
  })
  it('jede Datei in teile/ und bauer/ hat die Form des Vertrags, und die Kette hat keinen Fehler außer noch fehlenden Lieferungen', async () => {
    const { teile: alle, fehler } = await alleTeile(); expect(fehler).toEqual([]); for (const t of alle) expect(teilFehler(t)).toEqual([]); expect(ordnen(alle).fehler.filter((f) => /zweimal|Kreis/.test(f))).toEqual([])
  })
})
