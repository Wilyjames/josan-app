// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » (ordre du Chef : « une même plateforme qui regroupe tout … connectée au
//  digital zwilling directement … pour tous les profils »). CLÉ NEUVE, ÉTEINTE : josan:wily_plattform_1224.
//   AUS (absente, autre valeur, carte illisible) : l'écran « Cockpit › Wily » d'hier, à l'octet près ; aucun code neuf chargé.
//   AN : un cadre autour du même écran (`WilyTor` dans index.js → Plattform.jsx) — la barre « Wily » avec ses onglets, la scène,
//        « Start » et « Smart » ; la conversation reste celle d'`AssistentFrage`. Aucune entrée de menu, aucune pilule, aucun droit en plus.
//  Fiche : docs/schalter/josan-wily-plattform-1224.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const WILY_PLATTFORM_SCHALTER = "josan:wily_plattform_1224";
let forciert = null;
/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function wilyPlattformAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(WILY_PLATTFORM_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : true / false force la clé, null rend la main à la carte. */
export function wilyPlattformSetzen(an) { forciert = an == null ? null : !!an; }

// Ordre du Chef, 24.12.2026 : « cette page de start sera l'écran d'accueil de l'app ». CLÉ NEUVE, ÉTEINTE : josan:wily_startseite_1224.
//   AN, avec la plateforme allumée : chaque profil du bureau arrive sur « Start » (lib/roles.js#startAnsicht) ; la Lage reste sous « Cockpit › Lage ».
//   AUS (ou plateforme éteinte) : la page d'arrivée d'hier. L'app du Mitarbeiter n'est pas concernée.   Fiche : docs/schalter/josan-wily-startseite-1224.md
export const WILY_STARTSEITE_SCHALTER = "josan:wily_startseite_1224";
export function wilyStartseiteAn() { try { return wilyPlattformAn() && schalterAn(WILY_STARTSEITE_SCHALTER) === true; } catch { return false; } }
