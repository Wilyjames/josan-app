// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — « Was hilft? » → l'écran où agir : la coque relit l'adresse (popstate) et juge le droit.
// ============================================================
import { adresseBauen } from "../../../lib/navigation/adresse.js";

/** Ouvre l'écran d'un levier (la coque relit l'adresse et juge le droit). */
export function zuAnsicht(view, fenster = typeof window !== "undefined" ? window : null) {
  if (!view || !fenster) return false;
  try { fenster.history.pushState(fenster.history.state, "", adresseBauen({ view })); fenster.dispatchEvent(new fenster.PopStateEvent("popstate", { state: null })); return true; } catch { return false; }
}

