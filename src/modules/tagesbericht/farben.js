// ============================================================
//  TAGESBERICHT · LA COULEUR D'UNE PERSONNE (module non-composant, 26.11.2026).
//  La sienne (`person.farbe`) si elle est du registre, sinon une ROTATION STABLE sur
//  REGISTERFARBEN tirée de l'identifiant (jamais de la place dans la liste).
//  Lue par le Cockpit (PersonenKarten, toujours) et, sous la clé `tagesbericht:design`
//  SEULEMENT, par le Teamkalender et le Lesen : la même personne a la même couleur
//  sur les trois écrans. Clé AUS : Kalender et Lesen ne l'appellent pas (l'écran d'hier).
// ============================================================
import { REGISTERFARBEN } from "./konstanten.js";

const FARB_KEYS = REGISTERFARBEN.map((f) => f.key);

/** La couleur d'une personne : la sienne si elle est connue, sinon une couleur
 *  de registre tirée de son identifiant (toujours la même pour le même id). */
export function farbeFuer(profilId, farbe) {
  if (farbe && FARB_KEYS.includes(farbe)) return farbe;
  const s = String(profilId || "");
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return FARB_KEYS[h % FARB_KEYS.length];
}
