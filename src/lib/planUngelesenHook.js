// 23.12.2026 · MA-3, MA-1 — der React-Teil von planUngelesen.js (getrennt : die Lohnregel liest planung.js ohne React).
import { useSyncExternalStore } from "react";
import { planUngelesenAbonnieren, planUngelesenLesen } from "./planUngelesen.js";
/** Zeichnet neu, wenn sich der Stand ändert. */
export function usePlanUngelesen() { return useSyncExternalStore(planUngelesenAbonnieren, planUngelesenLesen, planUngelesenLesen); }
