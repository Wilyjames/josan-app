// JOSAN UND ZWILLING, EIN KOPF · DIE FÄLLE DER STADT (S7-EINS, 23.12.2026). PUR : lit D2, dans l'ordre exact de la page (seite/teile/a2-szene.js#faelle).
const L = (x) => (Array.isArray(x) ? x : [])
/** Le nom de chaque code de la page (seite/echt.js#PN). */
export const PN = Object.freeze({ gf: 'Geschäftsführung', pm: 'Projektmanager', el: 'Einsatzleitung', tl: 'Teamleiter', ln: 'LN-Management', lo: 'Lohnbuchhaltung', st: 'Statistiker', vw: 'Verwaltung', qm: 'QM', fp: 'Fuhrpark', fg: 'Fahrgemeinschaft', uk: 'Unterkunft', ma: 'Materialwirtschaft', kr: 'Kraftstoff', ad: 'Administrator', mi: 'Mitarbeiter', sa: 'Sakra vor Ort', zw: 'Der Zwilling' })
/** Les cas de ce profil, premier d'abord. `liste` : Z_profil.liste (avec quel cas chacun commence). null : pas lus, jamais []. */
export function faelleVon(D2, k, liste = []) {
  if (!D2 || !Array.isArray(D2.f)) return null
  if (k === 'lo') return []
  const e = (L(liste).find((x) => x[0] === k) || [])[1], l = D2.f.filter((f) => f.id !== 'lohn-aussen' && (k === 'gf' || L(f.p).includes(k)))
  return [...l].sort((a, b) => (b.id === e) - (a.id === e) || (b.wer === k) - (a.wer === k))
}
export const fallVon = (D2, id) => (D2 && Array.isArray(D2.f) ? D2.f.find((f) => f.id === id) || null : null)
/** Le cas qui porte cette Schicht, si le moteur sait le jouer (`eo` : Schicht → son objet dans la ville). */
export function fallZurSchicht(faelle, kern, id) {
  const o = kern && kern.eo ? kern.eo[id] : null, da = L(faelle).filter((f) => kern && kern.faelle && kern.faelle[f.id])
  return da.find((f) => L(kern.faelle[f.id].ids).includes(id)) || (o == null ? null : da.find((f) => L(f.ob).includes(o) && /Zusage|Absage|Pflicht|Nachweis abgelaufen|Antrag/.test(f.n))) || null
}
