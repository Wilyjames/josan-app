// PLANSPIEL-FASSUNG, DIRECT (24.12.2026). PUR. Un véhicule sans TÜV est rendu et rien ne le remplace : le problème reste ouvert, mais le calcul ne le voit plus
// (il cherche les équipes dont le véhicule ne peut pas rouler, et cette équipe n'en a plus). Vu après « Rückgängig » : le cas disparaissait de la liste.
// Pour le CALCUL seul, l'équipe garde donc son dernier véhicule tant que personne ne lui en donne un autre, sept jours au plus. Rien n'est écrit, l'état de l'app n'est pas touché.
import { berlin } from '../kontext.js'
const TAGE = 7, tag = (v) => (/^\d{4}-\d\d-\d\d/.exec(String(v || '')) || [''])[0]
/** `stand` : appStand() ; rendu tel quel (le même objet) s'il n'y a pas de trou. */
export function mitTuevLuecke(stand, jetzt) {
  const F = stand && stand.fuhrpark, Z = F && F.zuordnungen; if (!F || !Array.isArray(F.fahrzeuge) || !Array.isArray(Z)) return stand
  const heute = berlin(jetzt).tag, alt = new Set(F.fahrzeuge.filter((f) => f && tag(f.tuevBis) && tag(f.tuevBis) < heute).map((f) => String(f.id))); if (!alt.size) return stand
  const gilt = (z) => !!z && (!z.bis || Date.parse(z.bis) > jetzt), haben = new Set(Z.filter(gilt).map((z) => String(z.mitarbeiterId))), vergeben = new Set(Z.filter(gilt).map((z) => String(z.fahrzeugId)))
  const letzte = new Map(); for (const z of Z) { if (!z || !z.mitarbeiterId || gilt(z) || !(Date.parse(z.von) < Date.parse(z.bis))) continue; const p = String(z.mitarbeiterId), a = letzte.get(p); if (alt.has(String(z.fahrzeugId)) && Date.parse(z.bis) > jetzt - TAGE * 86400000 && (!a || Date.parse(z.bis) > Date.parse(a.bis))) letzte.set(p, z) }
  const offen = new Set([...letzte].filter(([p, z]) => !haben.has(p) && !vergeben.has(String(z.fahrzeugId))).map(([, z]) => z)); if (!offen.size) return stand
  return { ...stand, fuhrpark: { ...F, zuordnungen: Z.map((z) => (offen.has(z) ? { ...z, bis: null } : z)) } }
}
