// LENTEUR ACCUEIL (20.12.2026) — fix:gf_cockpit_schnell_1220 : le chiffre de l'année du GF-Cockpit est calculé
// une fois par jeu de sources, plus à chaque arrivée d'une donnée étrangère (fiche docs/schalter/fix-gf-cockpit-schnell-1220.md).
import { schalterAn } from "../../data/backendFlag.js";

export const GF_COCKPIT_SCHNELL_SCHALTER = "fix:gf_cockpit_schnell_1220";
/** « an » strict ; absente, illisible ou autre valeur : AUS (le calcul reste dans le grand useMemo, comme avant). */
export const gfCockpitSchnellAn = () => { try { return schalterAn(GF_COCKPIT_SCHNELL_SCHALTER) === true; } catch { return false; } };
