// 23.12.2026 — der React-Haken zu planUngelesen.js, für sich: planUngelesen.js bleibt ohne React, weil ladeplan.js und damit
// der Wächter am Server (Kraftstoff-Schätzung) sie mitlesen (Prüfbank t40-regel-graph-rein).
import { useSyncExternalStore } from "react";
import { abonnieren, lesen } from "./planUngelesen.js";

/** Zeichnet neu, wenn sich der Stand ändert. */
export function usePlanUngelesen() { return useSyncExternalStore(abonnieren, lesen, lesen); }
