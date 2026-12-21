// ============================================================
//  18.11.2026 · M3.css — « Zeiterfassung — mein Team » (MA › Plan, fiche du Sakra) LISIBLE SUR DESKTOP.
//  Ordre du propriétaire (~17:00Z) : « Tu peux optimiser le CSS pour le desktop ».
//  INTERRUPTEUR : read_from["ui:ze_team_desktop"] = "an" ; absent, autre valeur ou carte illisible : AUS,
//  l'écran d'aujourd'hui à l'octet. AN : un attribut `data-zed` sur la carte [data-anker="ma-sakra-zeit"] ;
//  la feuille zeTeamDesktop.css ne s'applique que sous lui, et seulement en desktop (≥ 1024 px, barre latérale).
//  Téléphone : rien. Aucun texte, aucun ordre, aucun droit, aucune paie : la mise en page seule.
//  Fiche : docs/schalter/ui-ze-team-desktop.md. Captures : scripts/captures-ze-team-desktop-1118/.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import "./zeTeamDesktop.css";

export const ZE_TEAM_DESKTOP = "ui:ze_team_desktop";
export function zeTeamDesktopAn() { try { return schalterAn(ZE_TEAM_DESKTOP) === true; } catch { return false; } }
/** Les attributs de la carte : {} sous AUS. */
export function zeTeamDesktopAttribute() { return zeTeamDesktopAn() ? { "data-zed": "" } : {}; }
