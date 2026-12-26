// 23.12.2026 · MA-3, MA-1 — der React-Teil von planUngelesen.js (getrennt : die Lohnregel liest planung.js ohne React).
import { useSyncExternalStore } from "react";
import { nichtAllesGeladen, planUngelesenAbonnieren, planUngelesenLesen, zahlenUngewiss } from "./planUngelesen.js";
/** Zeichnet neu, wenn sich der Stand ändert. */
export function usePlanUngelesen() { return useSyncExternalStore(planUngelesenAbonnieren, planUngelesenLesen, planUngelesenLesen); }
/** K7 26.12 — ist eine dieser Quellen gerade nicht gelesen ? Ohne `quelle` : irgendeine Fachquelle (Chat, Brett, Glocke zählen nicht). Zeichnet neu, wenn sich das ändert. */
export function useNichtGelesen(quelle = null) {
  const lesen = () => (quelle ? nichtAllesGeladen(quelle) : zahlenUngewiss());
  return useSyncExternalStore(planUngelesenAbonnieren, lesen, lesen);
}
