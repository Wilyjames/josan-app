// Z1 · AUTO-VERW (14.12.2026) — la clé du domaine « Verwaltung & Konformität » de l'Autopilot.
// Le domaine n'agit que si SA clé ET la clé maîtresse sont « an » (le serveur fait la même lecture :
// public.autopilot_verwaltung_an()). Une des deux absente, « aus » ou illisible : l'app d'hier, bit pour bit.
import { schalterAn } from "../../../data/backendFlag.js";

export const VERW_SCHALTER = "autopilot:verwaltung_1214";
export const MEISTER_SCHALTER = "zwilling:autopilot_1214";
export function autopilotVerwAn() {
  try { return schalterAn(VERW_SCHALTER) === true && schalterAn(MEISTER_SCHALTER) === true; } catch { return false; }
}
