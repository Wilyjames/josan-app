// ============================================================
//  PLANSPIEL · C2-PS-KONZEPT-KRISE P3 (compte 2, 21.12.2026) — concept V2 ch. 8 « le jumeau inversé et la résilience » DANS la
//  ville : Karte › « Der Zwilling » (zw.tuerme : « Regler · vergleicht mit dem Ziel ») › l'intérieur d'hier, et dessous la
//  section « Vom Ziel her rechnen » (pied, registre host/innenPied1221.js) : 8.1 Ziel suchen, 8.2 Reihenfolge, 8.3 Fragilität,
//  8.4 Fristen, 8.5 Strategie — chaque partie a SON geste, calcule sur une COPIE de la semaine lue (moteurs existants,
//  host/konzeptInverseModell1221.js) ; le résultat dans le tiroir ET sur la ville (« Der Zwilling » et les Baustellen qui
//  dépendent d'une seule personne marqués « Einzelpunkt · Probe »).
//  Clé planspiel:konzept_inverse_1221, livrée AUS (lecteur pur : exactement « an ») : AUS = aucun pied, rien chargé, la ville
//  à l'octet. Rien n'est écrit en base. PUR : aucune lecture, aucune écriture.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const KONZEPT_INVERSE_SCHALTER = "planspiel:konzept_inverse_1221";
export function konzeptInverseAn(an = schalterAn) {
  try { return an(KONZEPT_INVERSE_SCHALTER) === true; } catch { return false; }
}
/** Le lieu « Der Zwilling » de la ville (les tours : le Regler qui compare avec le but). */
export const INVERSE_ORT = "zw.tuerme";
