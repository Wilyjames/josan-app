// Z1 · AUTO-VERW (14.12.2026) — la clé du domaine « Verwaltung & Konformität » de l'Autopilot (code « verw »).
// Le domaine n'agit que si SA clé (autopilot:verw_1214) ET la clé maîtresse sont « an » : le lecteur unique d'AUTO
// (lib/autopilot/autopilot.js, autopilotAn) ; le serveur fait la même lecture (public.autopilot_darf('verw', 1)).
// Une des deux absente, « aus » ou illisible : l'app d'hier, bit pour bit.
import { autopilotAn, autopilotDomaeneSchalter, AUTOPILOT_SCHALTER } from "../../../lib/autopilot/autopilot.js";

export const VERW_DOMAENE = "verw";
export const VERW_SCHALTER = autopilotDomaeneSchalter(VERW_DOMAENE);
export const MEISTER_SCHALTER = AUTOPILOT_SCHALTER;
export function autopilotVerwAn() {
  try { return autopilotAn(VERW_DOMAENE) === true; } catch { return false; }
}
