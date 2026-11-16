// ============================================================
//  P052-6 (parcours 052, 11.11.2026) — « ERFASSEN » AU BUREAU SANS RÉSEAU NE SE TAIT PLUS.
//  Même famille que P058-5 (freigabeNetz.js) : réseau coupé, la ligne partait au
//  retour du réseau, mais l'écran restait 14 s muet. Il le dit AVANT d'attendre.
//  Rien ne change à la porte ni à la clef d'envoi.
// ============================================================
import { istOhneNetz } from "./freigabeNetz.js";

export const BUERO_OHNE_NETZ_TEXT = "Kein Netz — die Büro-Stunden werden gesendet, sobald das Netz zurück ist.";

/** Hors ligne : un toast « warn » et `true` ; sinon rien et `false`. */
export function bueroOhneNetzMelden(toast, tt = (s) => s, nav = typeof navigator !== "undefined" ? navigator : null) {
  if (!istOhneNetz(nav)) return false;
  if (toast) toast(tt(BUERO_OHNE_NETZ_TEXT), "warn");
  return true;
}
