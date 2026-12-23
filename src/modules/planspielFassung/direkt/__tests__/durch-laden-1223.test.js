// COORD2 · 23.12.2026 — la ville restait noire à la première ouverture d'un compte sans lecture gardée (Fuhrpark, vraie base) : dans le Worker, personne ne
// posait « Durchführung geladen », le Leitstand l'attendait 11 s et rendait un plan vide. durchLaden la pose pendant la lecture.
import { describe, it, expect, vi, beforeEach } from 'vitest'
const L = vi.hoisted(() => ({ antwort: { wert: null, gefallen: null }, gelesen: [], gesetzt: [] }))
vi.mock('../../../../lib/storage.js', async (orig) => ({ ...(await orig()), sGetStand: async (k) => { L.gelesen.push(k); return L.antwort } }))
vi.mock('../../../../lib/woche.js', async (orig) => ({ ...(await orig()), setDurchfuehrung: (w) => { L.gesetzt.push(w) } }))
import { durchLaden } from '../teile/woche.js'
const K = () => { const m = new Map(); return { einmal: (n, f) => { if (!m.has(n)) m.set(n, Promise.resolve().then(f)); return m.get(n) } } }
beforeEach(() => { L.antwort = { wert: null, gefallen: null }; L.gelesen = []; L.gesetzt = [] })
describe('durchLaden : l’état « Durchgeführt » est là pendant la lecture du Leitstand', () => {
  it('lu : posé tel quel, une seule fois par passage', async () => {
    L.antwort = { wert: { a: { st: 'ja' } }, gefallen: null }; const k = K()
    expect(await Promise.all([durchLaden(k), durchLaden(k)])).toEqual([true, true])
    expect(L.gelesen).toEqual(['state:durchfuehrung']); expect(L.gesetzt).toEqual([{ a: { st: 'ja' } }])
  })
  it('aucune valeur : rien n’est posé, ce n’est pas un 0', async () => { expect(await durchLaden(K())).toBe(false); expect(L.gesetzt).toEqual([]) })
  it('lecture tombée : rien n’est posé (« nicht gelesen », comme avant)', async () => { L.antwort = { wert: { alt: 1 }, gefallen: 'netz' }; expect(await durchLaden(K())).toBe(false); expect(L.gesetzt).toEqual([]) })
  it('le Teil « quellen » la demande avant d’attendre le Leitstand', async () => {
    const { readFileSync } = await import('node:fs'); const q = readFileSync(new URL('../teile/quellen.js', import.meta.url), 'utf8')
    expect(q.indexOf('durchLaden(K)')).toBeGreaterThan(0); expect(q.indexOf('durchLaden(K)')).toBeLessThan(q.indexOf('quellenLesen({ profil: K.profil'))
  })
})
