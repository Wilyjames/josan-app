// Les places d'un véhicule, seules (sorties de logic.js le 23.12.2026, même texte) : logic.js atteint le magasin et la carte, un Worker n'en a pas besoin.
import { clean } from "../../lib/format.js";

/** Places PASSAGERS d'un véhicule (conducteur non compris). `sitze` sur la
 *  fiche prime si on la renseigne un jour ; sinon un ordre de grandeur par
 *  type. Ce sont des VALEURS PAR DÉFAUT, pas une vérité constructeur. */
export const SITZE_STANDARD = { auto: 4, bus: 8 };
export function sitzplaetze(fahrzeug) {
  const s = +(fahrzeug && fahrzeug.sitze);
  if (s > 0) return Math.floor(s);
  return SITZE_STANDARD[clean(fahrzeug && fahrzeug.typ)] || SITZE_STANDARD.auto;
}
