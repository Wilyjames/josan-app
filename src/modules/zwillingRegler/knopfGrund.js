// ============================================================
//  13.12.2026 · Z1 — fix:zwilling_knopf_grund_1213
//  Le banc src/__tests__/audit-knopf-ohne-grund.test.js comptait 7 boutons des écrans du Zwilling qui se
//  refusent (règle ou état) sans le dire. Clé AN : chaque refus porte son motif en `title`. Clé AUS (défaut) :
//  title vide, l'écran d'aujourd'hui à l'identique. Rien d'autre ne change (mêmes conditions `disabled`).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const KNOPF_GRUND = "fix:zwilling_knopf_grund_1213";

export function knopfGrundAn() {
  try { return schalterAn(KNOPF_GRUND) === true; } catch { return false; }
}
