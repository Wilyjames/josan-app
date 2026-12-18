// ============================================================
//  V2 · ANSCHLUSS · lageTor.js (V2-RACCORD LOT 4g) — la Lage réelle POUR UN ÉCRAN HORS d'anschluss, déjà passée au
//  filtre des droits (sicht.js `lageSicht`). Une seule porte (banc sicht-1218 ④) : un écran ne lit jamais lage.js en direct.
//  Sans paie : lage.js et sicht.js seulement.
// ============================================================
import { v2Lage } from "./lage.js";
import { lageSicht, aktuellerLeser } from "./sicht.js";

/** `v2Lage` filtrée pour le lecteur `L` (défaut : le profil courant). */
export function v2LageFuerLeser(stand, { heute = "", leser = null } = {}) {
  return lageSicht(v2Lage(stand, { heute }), leser || aktuellerLeser());
}
