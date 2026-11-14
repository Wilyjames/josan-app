// ============================================================
//  12.11.2026 · T47 d) — LE MINIJOBBER DE LA BAUSTELLE A LUI AUSSI LE PLANCHER DE 8 H (M1.ba-17).
//
//  Décision du propriétaire (12.11 13:00Z, via M2) : le Minijobber de la Baustelle a lui aussi le
//  minimum de 8 h ; le Büro (999) reste dehors (MINDEST_NUR_BAUSTELLE) ; l'exception du Lohnmanager
//  passe avant le plancher (lohnSonderfall, LOHN_MANAGER_IST_VOR_BODEN). « Tout reste derrière son
//  interrupteur AUS jusqu'à la preuve » : la garde MINDEST_OHNE_MINIJOB (logic.js) ne tombe qu'AN.
//
//  Interrupteur `lohn:minijob_baustelle_mindest` (app_config read_from, "an" = allumé, lu à chaque
//  calcul ; absent, autre valeur, carte illisible : AUS — docs/schalter/lohn-minijob-baustelle-mindest.md).
//  AUS : la paie d'aujourd'hui, au centime (pas de plancher pour un contrat geringfügig).
//  AN  : le Minijob a le plancher comme les autres, aux mêmes conditions (jour ≥ 09.11.2026, Schicht
//        de chantier, ni Ausfall ni Sonderfall ni décompte du Lohnmanager).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const MINIJOB_BAUSTELLE_MINDEST_SCHALTER = "lohn:minijob_baustelle_mindest";
var MINIJOB_BAUSTELLE_MINDEST;   // undefined = la carte app_config ; true/false = forcé par un banc
/** AN : le Minijob de chantier reçoit le plancher de 8 h. */
export function minijobBaustelleMindest() {
  if (MINIJOB_BAUSTELLE_MINDEST !== undefined) return MINIJOB_BAUSTELLE_MINDEST;
  try { return schalterAn(MINIJOB_BAUSTELLE_MINDEST_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : true/false force, null rend la main à la carte app_config. */
export function minijobBaustelleMindestSetzen(an) { MINIJOB_BAUSTELLE_MINDEST = an == null ? undefined : !!an; }
