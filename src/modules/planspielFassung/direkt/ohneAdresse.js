// L'adresse de compte d'une personne n'est jamais un texte à montrer (C2-PLAN-ABNAHME, 23.12.2026 : « erinnert … durch …@… »). PUR.
const MAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu
/** « durch x@y » → « durch das Büro », « von x@y » → « vom Büro » ; partout ailleurs « das Büro ». */
export const ohneAdresse = (t) => (typeof t !== 'string' || !t.includes('@') ? t : t.replace(new RegExp(`\\bvon\\s+${MAIL.source}`, 'giu'), 'vom Büro').replace(MAIL, 'das Büro'))
/** La même chose dans tout un cas ; ce qui n'a pas d'adresse garde son objet. */
export function ohneAdressen(x) {
  if (typeof x === 'string') return ohneAdresse(x)
  if (Array.isArray(x)) { let neu = null; x.forEach((v, i) => { const w = ohneAdressen(v); if (w !== v) (neu ||= [...x])[i] = w }); return neu || x }
  if (x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype) { let neu = null; for (const [k, v] of Object.entries(x)) { const w = ohneAdressen(v); if (w !== v) (neu ||= { ...x })[k] = w } return neu || x }
  return x
}
