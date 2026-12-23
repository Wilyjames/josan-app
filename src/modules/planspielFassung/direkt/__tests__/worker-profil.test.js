// Le Worker du Planspiel sait quel profil est ouvert, comme la racine de l'app (useRechteStand). Sans cela, un dossier dont le serveur a retiré les pièces
// médicales (Einsatzleitung, Teamleiter, QM …) passait pour complet, et « Nachweis noch nicht geprüft » disparaissait. Vrai motor.js ; seuls le client et l'antrieb sont faux.
import { describe, it, expect, vi, beforeEach } from 'vitest'
const gesehen = vi.hoisted(() => [])
vi.mock('../../../../supabase.js', () => { const leer = { data: [], error: null }, q = new Proxy(function () {}, { get: (_t, k) => (k === 'then' ? (ok) => ok(leer) : k === 'url' ? 'https://bank.test/rest/v1' : k === 'rest' ? { url: 'http://banc/rest/v1', fetch: async () => new Response('[]') } : q), apply: () => q }); return { supabase: q } })
vi.mock('../../host/antrieb.js', async () => { const M = await import('../../../verwaltung/medizinUrteil.js'); return { antriebNeu: () => { gesehen.push([M.medizinProfil(), M.medizinVerdeckt()]); return { tabellen: async () => [], wecken: async () => {} } } } })
import { motorStarten } from '../arbeiter/motor.js'
import { VORRAT } from '../arbeiter/klient.js'   // le client réel du Worker pose cette réserve ; ici il est faux, elle ne lit rien
import { medizinZuruecksetzen } from '../../../verwaltung/medizinUrteil.js'

beforeEach(() => { gesehen.length = 0; VORRAT.dieser = { vorholen: async () => {} }; medizinZuruecksetzen(); if (!globalThis.localStorage) globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 } })
const start = (profil) => motorStarten({ profil, karte: {}, akteur: { drole: profil }, geliehen: null, fragen: async () => false, senden() {} })
describe('der Worker rechnet mit dem Profil der Sitzung', () => {
  it.each(['einsatzleiter', 'teamleiter', 'qm', 'lohn'])('%s : ce que le serveur retire est su avant le premier calcul', async (p) => { await start(p); expect(gesehen).toEqual([[p, true]]) })
  it.each(['chefin', 'master', 'verwaltung'])('%s : lit le dossier entier, rien ne change', async (p) => { await start(p); expect(gesehen).toEqual([[p, false]]) })
})
