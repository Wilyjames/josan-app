// S3-PROFILE (23.12.2026) — UNE lecture par fichier : la carte générée (scripts/echtzeit-karte.mjs) relie chaque clé aux magasins du
// fichier qui la nomme ; plusieurs lectures ensemble feraient tout relire à chaque changement.
import { useQuery } from "@tanstack/react-query";
import { LV_COCKPIT_QK, lvCockpitLesen } from "../../../projekte/lvCockpit.js";
export const useLv = (enabled) => useQuery({ queryKey: LV_COCKPIT_QK, queryFn: lvCockpitLesen, enabled });
