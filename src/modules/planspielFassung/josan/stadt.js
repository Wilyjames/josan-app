// JOSAN UND ZWILLING, EIN KOPF · DIE FÄLLE DER STADT (S7-EINS, 23.12.2026). PUR : lit D2, dans l'ordre exact de la page (seite/teile/a2-szene.js#faelle).
import { ordnerNeu } from './reihenfolge.js'

const L = (x) => (Array.isArray(x) ? x : [])
/** Le nom de chaque code de la page (seite/echt.js#PN). */
export const PN = Object.freeze({ gf: 'Geschäftsführung', pm: 'Projektmanager', el: 'Einsatzleitung', tl: 'Teamleiter', ln: 'LN-Management', lo: 'Lohnbuchhaltung', st: 'Statistiker', vw: 'Verwaltung', qm: 'QM', fp: 'Fuhrpark', fg: 'Fahrgemeinschaft', uk: 'Unterkunft', ma: 'Materialwirtschaft', kr: 'Kraftstoff', ad: 'Administrator', mi: 'Mitarbeiter', sa: 'Sakra vor Ort', zw: 'Der Zwilling' })
/** Geschäftsführung et Administrator voient tout l'établissement (seite/klar.js#PNPL) ; les autres, les cas qui les nomment. */
export const siehtGanzes = (k) => k === 'gf' || k === 'ad'
/** Les cas de ce profil, dans l'ordre de la page : les siens d'abord (sauf la direction), puis le plus pressé. null : pas lus, jamais []. */
export function faelleVon({ D1, D2, kern, k } = {}) {
  if (!D2 || !Array.isArray(D2.f)) return null
  if (k === 'lo') return []
  const ganz = siehtGanzes(k), l = D2.f.filter((f) => f.id !== 'lohn-aussen' && (ganz || L(f.p).includes(k)))
  const o = ordnerNeu({ D1, D2, kern })(l)   // l'ordre de « Das brennt » : la première phrase de Wily est le premier cas de la page
  return ganz ? o : [...o.filter((f) => f.wer === k), ...o.filter((f) => f.wer !== k)]
}
/** Ceux que ce profil porte, dans l'ensemble : ils le nomment. */
export const beiDir = (l, k) => L(l).filter((f) => f.wer === k || L(f.p).includes(k))
export const fallVon = (D2, id) => (D2 && Array.isArray(D2.f) ? D2.f.find((f) => f.id === id) || null : null)
/** Le cas qui porte cette Schicht, si le moteur sait le jouer (`eo` : Schicht → son objet dans la ville). */
export function fallZurSchicht(faelle, kern, id) {
  const o = kern && kern.eo ? kern.eo[id] : null, da = L(faelle).filter((f) => kern && kern.faelle && kern.faelle[f.id])
  return da.find((f) => L(kern.faelle[f.id].ids).includes(id)) || (o == null ? null : da.find((f) => L(f.ob).includes(o) && /Zusage|Absage|Pflicht|Nachweis abgelaufen|Antrag/.test(f.n))) || null
}
