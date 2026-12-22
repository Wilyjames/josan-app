// K7 VILLE-AUTOPILOT · 22.12.2026 (compte 4) — l'autopilote dans la ville (registre host/innenPied1221.js). Clé planspiel:ville_autopilot_1222.
import { autopilotOrt } from "../plan1222/ville-autopilot/schalter.js";
export { passt, an, laden, dazu } from "../plan1222/ville-autopilot/teil.js";
/** Avant le moteur (rang -1) : d'abord ce qu'il a fait et ce qu'il propose. */
export const rang = -2;
/** Dans son propre bâtiment (ap.*), au-dessus de l'intérieur du module ; ailleurs, dessous. */
export const oben = (id) => { const o = autopilotOrt(id); return !!(o && o.eigen); };
