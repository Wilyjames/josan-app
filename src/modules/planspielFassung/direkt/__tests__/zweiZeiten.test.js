// K2 · le passage en deux temps (lauf.js `spaet`, dauerlauf.js `zweiZeiten`, host/sagen.js `unterwegs`) : la ville d'abord, le reste ensuite et nommé,
// et à la fin exactement le résultat d'un passage d'un seul tenant.
import { describe, it, expect } from 'vitest'
import { laufen, alleTeile } from '../lauf.js'
import { spaeteTeile, SPAET } from '../vorn.js'
import { dauerlaufNeu } from '../dauerlauf.js'
import { unterwegs, UNTERWEGS } from '../../host/sagen.js'

const kontext = (alt = null, jetzt = 1) => { const K = { jetzt, heute: '2026-12-23', profil: 'chefin', werte: new Map(alt ? alt.werte : []), zeiten: new Map(alt ? alt.zeiten : []), letzte: new Map(alt ? alt.letzte : []), spuren: new Map(alt ? alt.spuren : []) }; return K }
const T = (name, braucht, gern, rechne, tabellen = []) => ({ name, braucht, gern, liefert: [name.toUpperCase()], tabellen, rechne: async (K) => { const r = await rechne(K); return { [name.toUpperCase()]: r } } })
const ohne = { atmen: null, zeuge: null, gleichzeitig: 3 }

describe('un passage en deux temps', () => {
  const welt = { x: 1, y: 1 }, rufe = []
  const teile = [
    T('plan', [], [], () => ({ x: welt.x }), ['plan']), T('szene', ['PLAN'], [], (K) => { rufe.push('szene'); return { s: K.werte.get('PLAN').x * 10 + welt.y } }, ['regler']),
    T('stadt', ['PLAN'], ['SZENE'], (K) => { rufe.push('stadt'); return { p: K.werte.get('PLAN').x, s: K.werte.has('SZENE') ? K.werte.get('SZENE').s : null } }), T('bild', ['SZENE'], [], (K) => ({ b: K.werte.get('SZENE').s })),
  ], spaet = new Set(['szene'])
  it('la première fois : la ville part sans la scène, ce qui en dépend attend ; à la fin tout est là', async () => {
    const K = kontext(); let vor = null
    const r = await laufen(K, teile, { ...ohne, spaet, zwischen: (z) => { vor = { stadt: K.werte.get('STADT'), bild: K.werte.has('BILD'), spaeter: z.spaeter, bericht: z.bericht.map((e) => e.name) } } })
    expect(vor).toEqual({ stadt: { p: 1, s: null }, bild: false, spaeter: ['szene', 'bild'], bericht: ['plan', 'stadt'] })
    expect(K.werte.get('STADT')).toEqual({ p: 1, s: 11 }); expect(K.werte.get('BILD')).toEqual({ b: 11 })
    expect(r.bericht.map((e) => [e.name, e.zustand]).sort()).toEqual([['bild', 'fertig'], ['plan', 'fertig'], ['stadt', 'fertig'], ['szene', 'fertig']])
  })
  it('après un changement : la ville prend la scène d\'avant, puis la neuve ; une scène inchangée ne refait rien', async () => {
    const K1 = kontext(); await laufen(K1, teile, ohne)
    welt.x = 2; let vor = null; const K2 = kontext(K1, 2); await laufen(K2, teile, { ...ohne, tabellen: ['plan'], spaet, zwischen: () => { vor = K2.werte.get('STADT') } })
    expect(vor).toEqual({ p: 2, s: 11 }); expect(K2.werte.get('STADT')).toEqual({ p: 2, s: 21 })
    rufe.length = 0; const K3 = kontext(K2, 3), r = await laufen(K3, teile, { ...ohne, tabellen: ['regler'], spaet, zwischen: () => {} })
    expect(rufe).toEqual(['szene']); expect(r.bericht.find((e) => e.name === 'szene').gleich).toBe(true); expect(K3.werte.get('STADT')).toBe(K2.werte.get('STADT'))
  })
  it('une scène en panne : la ville le voit au deuxième temps, comme dans un passage d\'un seul tenant', async () => {
    const krank = teile.map((t) => (t.name === 'szene' ? { ...t, rechne: async () => { throw new Error('weg') } } : t)), K = kontext(), r = await laufen(K, krank, { ...ohne, spaet, zwischen: () => {} })
    expect(K.werte.has('SZENE')).toBe(false); expect(Object.fromEntries(r.bericht.map((e) => [e.name, e.zustand]))).toEqual({ plan: 'fertig', stadt: 'fertig', szene: 'fehler', bild: 'ausgelassen' })
  })
})

describe('cent chaînes tirées au hasard', () => {
  it('même résultat en un temps et en deux, premier passage et relectures', async () => {
    let g = 7; const w = (n) => { g = (g * 1103515245 + 12345) % 2147483648; return Math.floor((g / 2147483648) * n) }
    let verschieden = 0
    for (let k = 0; k < 100; k++) {
      const n = 6 + w(8), quelle = Array.from({ length: n }, () => w(5)), form = Array.from({ length: n }, (_, i) => ({ b: Array.from({ length: i }, (_, j) => j).filter(() => w(4) === 0), g: Array.from({ length: i }, (_, j) => j).filter(() => w(4) === 0), mod: 2 + w(6) }))
      const teile = form.map((f, i) => T('t' + i, f.b.map((j) => 'T' + j), f.g.map((j) => 'T' + j), (K) => { if (quelle[i] === 4) throw new Error('kaputt'); return { v: ([...f.b, ...f.g].reduce((s, j) => s + (K.werte.has('T' + j) ? K.werte.get('T' + j).v : 100), quelle[i])) % f.mod } }, ['q' + i]))
      const spaet = new Set(teile.filter(() => w(4) === 0).map((t) => t.name)), bild = (K, r) => ({ werte: Object.fromEntries([...K.werte].sort()), zustand: Object.fromEntries(r.bericht.map((e) => [e.name, e.zustand === 'behalten' ? 'fertig' : e.zustand]).sort()) })
      let A = kontext(), B = kontext(), ra = await laufen(A, teile, ohne), rb = await laufen(B, teile, { ...ohne, spaet, zwischen: () => {} }); expect(bild(B, rb)).toEqual(bild(A, ra))
      for (let m = 0; m < 3; m++) {
        const i = w(n); quelle[i] = w(5); const tabellen = ['q' + i], C = kontext(A, m + 2), D = kontext(B, m + 2), vor = JSON.stringify([...B.werte])
        ra = await laufen(C, teile, { ...ohne, tabellen }); rb = await laufen(D, teile, { ...ohne, tabellen, spaet, zwischen: () => {} }); expect(bild(D, rb)).toEqual(bild(C, ra)); if (JSON.stringify([...D.werte]) !== vor) verschieden++; A = C; B = D
      }
    }
    expect(verschieden).toBeGreaterThan(100)
  })
})

describe('dans la vraie chaîne', () => {
  it('la ville, les cas et le monde du calcul ne sont pas tardifs ; chaque nom tardif existe', async () => {
    const { teile } = await alleTeile(), namen = spaeteTeile(teile), von = new Map(teile.flatMap((t) => t.liefert.map((x) => [x, t.name])))
    for (const x of ['Q', 'BAU', 'D1', 'KENN', 'D2', 'Z_kern', 'FAELLE', 'STUNDEOUT', 'DRAN', 'WEGE', 'Z_ged', 'Z_bew', 'Z_profil', 'SZENBAU']) expect([x, namen.has(von.get(x))]).toEqual([x, false])
    for (const x of SPAET) expect([x, von.has(x)]).toEqual([x, true])
    for (const x of ['MOTOREN', 'PROFILE', 'EINSTELLEN', 'Z_einst']) expect([x, namen.has(von.get(x))]).toEqual([x, true])
  }, 60000)
  it('ce qui est en route est nommé, avec l\'heure de ce qu\'on voit ; une panne déjà dite n\'est pas dite deux fois', () => {
    expect(unterwegs([{ name: 'motoren3', liefert: ['MOTSELBST', 'MOTOREN'], zuletzt: 0 }, { name: 'einstellen', liefert: ['EINSTELLEN'], zuletzt: null }, { name: 'signale', liefert: ['SIGNALE'], zuletzt: 5 }], [{ was: 'Signale' }]))
      .toEqual([{ was: 'Motoren', grund: UNTERWEGS, stand: '1970-01-01T00:00:00.000Z' }, { was: 'Einstellungen', grund: UNTERWEGS }])
  })
  it('la lecture qui dure rend deux états, le premier dit ce qui manque encore ; sans réglage, un seul', async () => {
    const teile = [T('a', [], [], () => 1, ['a']), { ...T('m', ['A'], [], () => 2), liefert: ['WERTE'], rechne: async () => ({ WERTE: 2 }) }], lauf = async (zweiZeiten) => { const s = []; const d = dauerlaufNeu({ teile, zweiZeiten, fenster: false, zeuge: null, auf: () => () => {}, atmen: () => {}, kontext: async (alt) => ({ ...kontext(alt), sb: {} }), fertig: (x) => s.push([!!x.vorab, (x.spaeter || []).map((y) => y.name), x.K.werte.has('WERTE')]) }); await d.start(); d.halt(); return s }
    expect(await lauf(true)).toEqual([[true, ['m'], false], [false, [], true]]); expect(await lauf(false)).toEqual([[false, [], true]])
  })
})
