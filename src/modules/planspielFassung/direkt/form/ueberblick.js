// C2-ANSCHLUSS-PLAN, 23.12.2026 : ce que la première vue (C2-UEBERBLICK, prets/C2-UEBERBLICK.md) demande en plus. Tout vient de ce que le passage a déjà lu. PUR.
//  ab.l[i][8] : l'instant où l'étape en cours a commencé, sinon null (la page dit « Beginn des Schritts nicht gelesen »). Un jour sans heure n'est pas un instant.
//  f[i].lage.person : qui est dran, quand UNE seule personne tient ce profil et que ce profil peut lire son nom ; sinon null (« Person nicht eingetragen »).
//  kz.fristen : fristWerk.js ; seulement là où kz existe : une page avec un kz vide dirait « keine Ursache ».
import { dranFuerFall } from '../dran.js'
import { s } from './worte.js'
const L = (x) => (Array.isArray(x) ? x : []), instant = (t) => typeof t === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d.*(Z|[+-]\d\d:?\d\d)$/.test(t) && Number.isFinite(Date.parse(t)) && !/T00:00:00(\.000)?Z$/.test(t)   // minuit UTC pile = un jour devenu instant en route (dran.js) : l'heure serait inventée

/** Profil → la personne, d'après les Karten der Profile déjà lues. */
export function traegerJe(PROFILE) {
  const aus = new Map(); for (const p of L(PROFILE && PROFILE.profile)) { const n = [...new Set(L((p.personen || {}).traeger).map((q) => String((typeof q === 'string' ? q : q && q.name) || '').trim()).filter((x) => x && !x.includes('@')))]; if (n.length === 1) aus.set(p.id, n[0]) }
  return aus
}
export function personDran(fall, DRAN, je) {
  if (!fall || fall.zustand === 'geschlossen') return null
  const p = (dranFuerFall(fall, DRAN) || {}).profil || fall.zustaendig
  if (p === 'mitarbeiter') return typeof fall.person === 'string' && fall.person.trim() ? fall.person.trim() : null
  return p === 'lohn' ? null : je.get(p) || null
}
export function ueberblickDazu(D2, { faelle = null, ABLAEUFE = null, DRAN = null, PROFILE = null, FRISTWERK = null }) {
  if (D2.ab && Array.isArray(D2.ab.l)) { const von = new Map(L(DRAN && DRAN.vorgaenge).map((v) => [v.id, v])); D2.ab.l.forEach((q, i) => { const x = L(ABLAEUFE && ABLAEUFE.laufend)[i], v = x && von.get(x.vorgang); q[8] = v && v.schritt === x.schritt && instant(v.seit) ? v.seit : null }) }
  if (Array.isArray(D2.f)) { const je = traegerJe(PROFILE); D2.f.forEach((q, i) => { if (q && q.lage) { const n = personDran(L(faelle)[i], DRAN, je); q.lage.person = n ? s(n) : null } }) }
  if (D2.kz) D2.kz = { ...D2.kz, fristen: Array.isArray(FRISTWERK) ? FRISTWERK.map((x) => ({ ...x, name: s(x.name) })) : null }
  return D2
}
