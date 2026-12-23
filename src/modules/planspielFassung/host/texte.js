// PLANSPIEL-FASSUNG · HÔTE — CE QUI VIENT DU WORKER ARRIVE EN TEXTE (C2-PLAN-BILD, 23.12.2026). Profil de production : à chaque lecture le fil de l'écran
//  recopiait puis récrivait en JSON toute la ville (0,2 à 0,3 s, pendant qu'on clique). Le Worker l'écrit une fois ; l'hôte la passe à la page telle quelle
//  et n'ouvre un bloc que s'il doit y changer quelque chose (un profil sans droit aux montants : tous, comme avant). PUR.
import { rangVon } from './stuecke.js'

/** Un bloc en JSON ; `rang` : pour D1, les listes dont d'autres pièces citent la place (stuecke.js), déjà écrites. */
export class Text {
  constructor(t, rang = null) { this.t = t; this.rang = rang; this.w = undefined }
  lesen() { return this.w === undefined ? (this.w = JSON.parse(this.t)) : this.w }
}
/** Les valeurs d'un passage : `get` ouvre, `roh` non. */
export class Werte extends Map {
  get(n) { const w = super.get(n); return w instanceof Text ? w.lesen() : w }
  roh(n) { return super.get(n) }
  * [Symbol.iterator]() { for (const n of this.keys()) yield [n, this.get(n)] }
}
/** Côté Worker : → { n, t, rang? } ; t absent : la valeur est vide. */
export const packe = (n, w) => { const t = w == null ? undefined : JSON.stringify(w); return n === 'D1' && t !== undefined ? { n, t, rang: { ged: rangVon('ged', w), bew: rangVon('bew', w) } } : { n, t } }
/** Côté hôte. */
export const auspacke = ({ t, rang }) => (t === undefined ? null : new Text(t, rang))
/** Le même texte que JSON.stringify(x), les blocs déjà écrits restant tels quels. */
export function textVon(x) {
  if (x instanceof Text) return x.t
  if (!x || typeof x !== 'object' || Array.isArray(x) || !Object.values(x).some((v) => v instanceof Text)) return JSON.stringify(x)
  const l = []; for (const [k, v] of Object.entries(x)) { const t = v instanceof Text ? v.t : JSON.stringify(v); if (t !== undefined) l.push(`${JSON.stringify(k)}:${t}`) }
  return `{${l.join(',')}}`
}
