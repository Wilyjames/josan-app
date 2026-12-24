// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT : LE MOTEUR HORS DU FIL DE L'ÉCRAN (C2-PLAN-BILD, 23.12.2026) — ③ le client du serveur, en lecture seule.
//  Dans le bundle de motor.worker.js, src/supabase.js reçoit ce `createClient` à la place de celui de supabase-js (scripts/lib/worker-ohne-netz.mjs).
//  Tout le reste de la couche de lecture de l'app (window.storage, tables, parts) est le vrai.
//   · le jeton vient de l'hôte (zugang.js) ; aucun renouvellement, aucun magasin de session ;
//   · seules partent des lectures : GET, HEAD, les fonctions du serveur qui ne peuvent rien écrire (leseRufe.gen.js : STABLE ou IMMUTABLE au schéma) et celles que
//     l'app range parmi ses lectures (lib/leseAufrufe.js). Le reste est refusé ici, avant le réseau, et nommé une fois dans la console ;
//   · aucun canal temps réel : l'hôte écoute (host/horchen.js) et transmet ce qui a changé.
// ============================================================
import { createClient as echt } from '@supabase/supabase-js'
import { istLeseRpc, istLeseFunktion } from '../../../../lib/leseAufrufe.js'
import { LESE_RUFE } from './leseRufe.gen.js'
import { jeton, sitzungJetzt, sitzungHoeren } from './zugang.js'
import { vorratNeu } from './vorrat.js'
import { gemeinsam } from './gemeinsam.js'
import { geraetTeile } from '../../../../lib/geraetTeile1224.js'

/** Lectures que le schéma dit VOLATILE pour une autre raison qu'une écriture. */
export const LIEST_AUCH = Object.freeze({ netz_zwilling_verlauf: 'nur wegen gen_random_uuid (Pseudonyme je Lesung), 20261204200010' })
/** So weist sich der Rechner des Planspiels beim Server aus : « alles lesen » gilt nur für seine Anfragen (planspiel_alles_lesen, 20261223149100). Eine Kopfzeile, die der Server schon durchlässt. */
export const WER_FRAGT = 'josan-planspiel'
/** K7 (24.12.2026) : `supabase.rest.fetch` setzt diese Kopfzeile nicht selbst. Ohne sie liest das Büro vorab nur, was es sonst sieht : Absagen, oder Tabellen mit zu wenig Zeilen, die als ganz gelten. */
export const mitAusweis = (init = {}) => ({ ...init, headers: { ...init.headers, 'X-Client-Info': WER_FRAGT } })
const RUFE = new Set([...LESE_RUFE, ...Object.keys(LIEST_AUCH)])
/** Une demande qui ne change rien au serveur ? */
export function istLesen(url, methode = 'GET', koerper = null) {
  const m = String(methode || 'GET').toUpperCase(); if (m === 'GET' || m === 'HEAD') return true
  const r = /\/rest\/v1\/rpc\/([a-z0-9_]+)(?:\?|$)/i.exec(String(url)); if (m !== 'POST') return false
  if (r) return RUFE.has(r[1]) || istLeseRpc(r[1])
  const f = /\/functions\/v1\/([a-z0-9-]+)(?:\?|$)/i.exec(String(url)); return !!f && istLeseFunktion(f[1], koerper)
}
const gesagt = new Set()
export const nurLesen = (hole) => async (ein, init = {}) => {
  const url = typeof ein === 'string' ? ein : (ein && ein.url) || String(ein), m = init.method || (ein && ein.method) || 'GET'
  if (istLesen(url, m, init.body)) return hole(ein, init)
  const was = `${m} ${String(url).replace(/^https?:\/\/[^/]+/, '').split('?')[0]}`; if (!gesagt.has(was)) { gesagt.add(was); console.warn(`[planspiel-fassung] Worker: nur Lesen, nicht gesendet: ${was}`) }
  return new Response(JSON.stringify({ code: 'NUR_LESEN', message: 'Der Zwilling-Worker liest nur.' }), { status: 405, headers: { 'content-type': 'application/json' } })
}
const kanal = () => { const k = { on: () => k, subscribe: () => k, unsubscribe: async () => 'ok', send: async () => 'ok', track: async () => 'ok', untrack: async () => 'ok', presenceState: () => ({}), state: 'closed', topic: '' }; return k }
/** Les lectures d'un passage, réunies (vorrat.js) ; `an` est posé par motor.js, quand la carte des clés est là. Dessous, entre deux passages : une même demande en route ne part qu'une fois (gemeinsam.js). */
export const VORRAT = { an: () => false, dieser: null }
let unterwegs = null, holen = (...x) => globalThis.fetch(...x)
/** Le magasin de ce Worker : un seul, que vorab.js le prépare avant l'app ou que l'app le crée. */
export function vorratBereit() {
  if (VORRAT.dieser) return VORRAT.dieser; unterwegs = gemeinsam((...x) => holen(...x))
  return (VORRAT.dieser = vorratNeu({ hole: unterwegs, an: () => VORRAT.an(), geraet: geraetTeile(() => { const s = sitzungJetzt(); return (s && s.user && s.user.id) || null }) }))
}
/** Une sonnette : ce qui est encore en route est parti avant le changement et ne sert plus à qui demande maintenant. */
export const unterwegsVergessen = () => { if (unterwegs) unterwegs.vergessen() }
export function createClient(url, key, opts = {}) {
  const g = opts.global || {}; if (g.fetch) holen = g.fetch; const V = vorratBereit()   // dès ici, chaque demande passe par le fetch de l'app
  const sb = echt(url, key, { ...opts, auth: undefined, accessToken: () => jeton(), global: { ...g, headers: { ...g.headers, 'X-Client-Info': WER_FRAGT }, fetch: nurLesen(V.fetch) } })
  const nein = async () => ({ data: { session: null, user: null }, error: new Error('Der Zwilling-Worker meldet niemanden an oder ab.') })
  const auth = {
    getSession: async () => { await jeton(); return { data: { session: sitzungJetzt() }, error: null } }, getUser: async () => { await jeton(); const s = sitzungJetzt(); return { data: { user: s ? s.user : null }, error: null } },
    onAuthStateChange(f) { const ab = sitzungHoeren(f); Promise.resolve().then(() => f('INITIAL_SESSION', sitzungJetzt())).catch((e) => console.error(e)); return { data: { subscription: { id: 'arbeiter', unsubscribe: ab } } } },
    startAutoRefresh: async () => {}, stopAutoRefresh: async () => {}, refreshSession: nein, setSession: nein, signOut: nein, signInWithPassword: nein, updateUser: nein,
  }
  const an = (k, v) => Object.defineProperty(sb, k, { configurable: true, writable: true, value: v })
  an('auth', auth); an('channel', kanal); an('removeChannel', async () => 'ok'); an('removeAllChannels', async () => []); an('getChannels', () => [])
  return sb
}
export default { createClient }
