// ============================================================
//  PLANSPIEL-FASSUNG · L'ENTRÉE DANS LA NAVIGATION (C2-CSS-RESSOURCEN, ligne 25 du contrat du direct, 23.12.2026).
//  La même clé et le même droit que l'hôte (../host/schalter.js) : un seul interrupteur. AUS ou autre profil : chaque
//  fonction rend le tableau REÇU, le même.
// ============================================================
import { useSyncExternalStore } from "react";
import { konfigWarten } from "../../../data/backendFlag.js";
import { fassungDirektAn, darfFassung } from "../host/schalter.js";

export const FASSUNG_ANSICHT = "planspielfassung";   // la vue de la coque, et son adresse /planspielfassung
export const FASSUNG_EINTRAG = "Planspiel";

/** La liste des vues permises, la vue comprise quand la clé est allumée et le profil en a le droit. */
export function fassungMenue(menu, drole) {
  if (!Array.isArray(menu) || menu.includes(FASSUNG_ANSICHT) || !fassungDirektAn() || !darfFassung(drole)) return menu;
  return [...menu, FASSUNG_ANSICHT];
}

/** Le menu peint : l'entrée à la fin du PREMIER groupe (« SMART », ou « GESCHÄFTSFÜHRUNG » chez la GF à cockpit). */
export function fassungNav(nav, allow, icon) {
  if (!Array.isArray(nav) || !nav.length || !Array.isArray(allow) || !allow.includes(FASSUNG_ANSICHT)) return nav;
  const [[grp, items], ...rest] = nav;
  return [[grp, [...items, [FASSUNG_ANSICHT, FASSUNG_EINTRAG, icon]]], ...rest];
}

function kartenAnkunft(melden) {
  let lebt = true;
  fassungDirektAn();   // lance la lecture de la carte si personne ne l'a fait
  try { const w = konfigWarten(); if (w) Promise.resolve(w).then(() => { if (lebt) melden(); }, () => {}); } catch { /* éteint */ }
  return () => { lebt = false; };
}
/** Dans la coque : repeint le menu quand la carte des clés est lue. */
export function useFassungSchalter() { return useSyncExternalStore(kartenAnkunft, fassungDirektAn, fassungDirektAn); }
