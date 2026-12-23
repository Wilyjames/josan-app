// Le même banc que planspielFassung/direkt/__tests__/worker-profil.test.js, pour le Worker de la liste (rechner.js). Il sait quel profil est ouvert, comme la racine de l'app (useRechteStand). Sans cela, un dossier dont le serveur a retiré les pièces
// médicales (Einsatzleitung, Teamleiter, QM …) passait pour complet, et « Nachweis noch nicht geprüft » disparaissait. Vrai rechner.js ; seuls le client et le dauerlauf sont faux.
import { describe, it, expect, vi, beforeEach } from 'vitest'
const gesehen = vi.hoisted(() => [])
vi.mock('../../../../supabase.js', () => { const leer = { data: [], error: null }, q = new Proxy(function () {}, { get: (_t, k) => (k === 'then' ? (ok) => ok(leer) : q), apply: () => q }); return { supabase: q } })
vi.mock('../../../planspielFassung/direkt/dauerlauf.js', async () => { const M = await import('../../../verwaltung/medizinUrteil.js'); return { dauerlaufNeu: () => { gesehen.push([M.medizinProfil(), M.medizinVerdeckt()]); return { start: async () => {}, geaendert() {} } } } })
import { motorStarten } from '../rechner.js'
import { medizinZuruecksetzen } from '../../../verwaltung/medizinUrteil.js'

beforeEach(() => { gesehen.length = 0; medizinZuruecksetzen(); if (!globalThis.localStorage) globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 } })
const start = (profil) => motorStarten({ profil, karte: {}, akteur: { drole: profil }, geliehen: null, fragen: async () => false, senden() {} })
describe('der Worker rechnet mit dem Profil der Sitzung', () => {
  it.each(['einsatzleiter', 'teamleiter', 'qm', 'lohn'])('%s : ce que le serveur retire est su avant le premier calcul', async (p) => { await start(p); expect(gesehen).toEqual([[p, true]]) })
  it.each(['chefin', 'master', 'verwaltung'])('%s : lit le dossier entier, rien ne change', async (p) => { await start(p); expect(gesehen).toEqual([[p, false]]) })
})
