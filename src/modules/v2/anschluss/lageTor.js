// ============================================================
//  V2 · ANSCHLUSS · lageTor.js (V2-RACCORD LOT 4g) — la Lage réelle POUR UN ÉCRAN HORS d'anschluss, déjà passée au
//  filtre des droits (sicht.js `lageSicht`). Une seule porte (banc sicht-1218 ④) : un écran ne lit jamais lage.js en direct.
//  Sans paie : lage.js et sicht.js seulement.
// ============================================================
import { v2Lage } from "./lage.js"; import { leseFehlerFuer } from "../../../lib/leseFehler.js";
import { lageSicht, aktuellerLeser } from "./sicht.js"; import { lageRolle } from "./verdiktRolle1220.js";   // 17.1 L3 l. 1304 (concept:v2_verdikt_rolle_1220) : AUS = le même objet

/** C4 23.12 : la lecture des Stammdaten est tombée et il n'y a personne : aucun Einsatz ne peut être jugé (chacun disait « nicht möglich », « BEREIT 0 », « Bedarfsdeckung 0 % »).
 *  À demander par un écran qui montre des verdicts ; un compte tiré du plan seul (heuteBuero) reste juste. */
export const ohnePersonen = (stand) => !!stand && !!leseFehlerFuer(["app:stammdaten"]) && !((stand.sd && stand.sd.mitarbeiter) || []).length;
/** `v2Lage` filtrée pour le lecteur `L` (défaut : le profil courant). */
export function v2LageFuerLeser(stand, { heute = "", leser = null } = {}) {
  const L = leser || aktuellerLeser(); return lageRolle(lageSicht(v2Lage(stand, { heute }), L), L);   // 17.1 L3 : le détail permis au rôle (AUS : lageSicht d'hier, même objet)
}
