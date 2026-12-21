// ============================================================
//  REPRISE (18.12.2026, fenêtre V2, lot DÉFAUTS) — clé client `fix:planungspanel_1218`.
//  Fiche : docs/schalter/fix-planungspanel-1218.md. Constats de lecture D1 (V2-MZ) sur le Planungsassistent.
//  AN :
//   ① « Alle übernehmen » s'arrête au PREMIER refus de l'hôte (mois clos, porte de la cellule) et le dit :
//     combien de lignes sont passées, laquelle a été refusée. Les lignes suivantes ne partent pas.
//   ② la porte du Zwilling est enregistrée UNE fois (au montage) ; elle lit le dernier état par une référence,
//     au lieu d'être retirée puis ré-enregistrée chez l'hôte à chaque rendu.
//  AUS (absente, ≠ « an », carte illisible) : l'app d'hier, à l'octet.
//  Pur : aucun React, aucun DOM ; ne lève jamais.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const PLANUNGSPANEL_SCHALTER = "fix:planungspanel_1218";

export function planungsPanelFixAn() {
  try { return schalterAn(PLANUNGSPANEL_SCHALTER) === true; } catch { return false; }
}

/** ① La boucle de « Alle übernehmen » sous la clé : s'arrête au premier refus.
 *  `uebernehmen(z)` rend true / false (ou une promesse). Rend { uebernommen, gesamt, abgelehnt: z | null }. */
export async function alleBisZumErstenNein(zeilen, uebernehmen) {
  const liste = Array.isArray(zeilen) ? zeilen : [];
  let uebernommen = 0;
  for (const z of liste) {
    let ok = false;
    try { ok = (await uebernehmen(z)) === true; } catch { ok = false; }
    if (!ok) return { uebernommen, gesamt: liste.length, abgelehnt: z };
    uebernommen += 1;
  }
  return { uebernommen, gesamt: liste.length, abgelehnt: null };
}
