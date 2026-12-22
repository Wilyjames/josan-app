// ============================================================
//  PLANSPIEL 1222 · heute/ — la clé, et le point de rencontre entre la porte (PlanspielTor.jsx, légère) et les données
//  (appDaten.jsx, chargé à la demande). Rien de lourd ici : la porte ne tire aucun catalogue.
//  Clé fix:planspiel_stand_heute_1222 (AUS : heuteLaden rend null, rien n'est attendu ni posé). Fiche : docs/schalter/fix-planspiel-stand-heute-1222.md
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";

export const STAND_HEUTE_SCHALTER = "fix:planspiel_stand_heute_1222";
export function standHeuteAn(an = schalterAn) { try { return an(STAND_HEUTE_SCHALTER) === true; } catch { return false; } }

let BAUEN = null;
/** Posé par appDaten.jsx au chargement du module (aucun calcul). */
export const heuteBereit = (f) => { BAUEN = typeof f === "function" ? f : null; };
/** L'objet `app.heute` ; null si la clé est AUS ou si le chargement échoue (la ville d'hier). */
export function heuteLaden(datenLaden, an = standHeuteAn) {
  if (!an()) return Promise.resolve(null);
  return Promise.resolve().then(datenLaden).then(() => (BAUEN ? BAUEN() : null)).catch(() => null);
}
