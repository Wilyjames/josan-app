// FAUTE-A2-partiels-04 (audit 13.11, décision du propriétaire 05:06Z : PR-ma-f-06 n°116 l'emporte).
// INTERRUPTEUR AUS `ma:plan_nur_echter_storno`. AN : dans « Deine Woche » du MA, seule la Schicht
// vraiment stornierte (wirk.label « Storniert », lib/lohn.js) se tait ; « Ausfall · Entscheidung offen »,
// « Ausfall · unbezahlt » et « Nicht durchgeführt » restent SA Schicht, avec leur vrai statut.
// AUS (Standard) : comme aujourd'hui (tout wirk.zaehlt faux = « storno »). Fichier à part, comme
// mitteilungen/schalter.js. Runbook : docs/schalter/ma-plan-nur-echter-storno.md.
import { schalterAn } from "../../data/backendFlag.js";
export const NUR_ECHTER_STORNO = "ma:plan_nur_echter_storno";
export function nurEchterStornoAn() { try { return schalterAn(NUR_ECHTER_STORNO) === true; } catch { return false; } }

/** Le punkt « storno » d'une Schicht de la semaine, et le libellé de son vrai statut (AN seulement). */
export function stornoUndLabel(e, an = nurEchterStornoAn()) {
  const aus = !!(e && e.wirk && !e.wirk.zaehlt && !e.unbestaetigt);
  if (!an) return { storno: aus, label: null };
  const echt = aus && e.wirk.label === "Storniert";
  return { storno: echt, label: aus && !echt && e.wirk.label ? String(e.wirk.label) : null };
}
