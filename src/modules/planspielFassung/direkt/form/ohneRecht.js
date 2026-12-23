// Beträge gehören nur in die Daten der Geschäftsführung. Hier werden sie entfernt, BEVOR der Bauer sie abgibt: Was nicht abgegeben wird, kann keine Ablage und kein Browser verraten.
// Die Regel selbst steht in ohneBetraege.js (K12) und gilt im Host noch einmal für das ganze Paket ; zweimal angewandt ändert sie nichts mehr.
import { fuerProfil } from '../ohneBetraege.js'
import { SEITE_VON } from '../ich.js'

/** Kürzel des Profils ; ein unbekanntes oder fehlendes Profil hat kein Recht auf Beträge. */
const kuerzel = (profil) => (Object.hasOwn(SEITE_VON, profil || '') ? SEITE_VON[profil] : '')
const geld = (v) => (typeof v === 'number' ? Math.sign(v) : v)
/** Eine Einstellung in Euro: Zahl, Grenzen und Vorschläge werden verdeckt, der Name bleibt. Stellen wie in form/rest.js (einstellen). */
const zeile = (z) => (!/€|\bEuro\b/.test(String(z[6] || '')) ? z : z.map((v, i) => ([4, 7, 8, 9, 13].includes(i) ? geld(v) : i === 5 ? (v ? '••• €' : v) : i === 10 || i === 16 ? [] : v)))

export function d2Fuer(D2, profil) {
  const k = kuerzel(profil); if (k === 'gf') return D2
  const { d2 } = fuerProfil({ d1: null, d2: D2, d3: null }, k)
  return d2.ei && d2.ei.g ? { ...d2, ei: { ...d2.ei, g: Object.fromEntries(Object.entries(d2.ei.g).map(([h, g]) => [h, { ...g, l: g.l.map(zeile) }])) } } : d2
}
export const gedFuer = (Z_ged, profil) => fuerProfil({ d1: null, d2: null, d3: { ged: Z_ged } }, kuerzel(profil)).d3.ged
