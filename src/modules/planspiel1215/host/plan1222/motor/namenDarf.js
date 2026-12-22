// PLANSPIEL 1222 · MOTOR — qui voit les noms dans le bloc du moteur (lu aussi par ville-autopilot).
import { hatRecht } from "../../../../../lib/rechte.js";

/** Le bureau qui voit les noms du Wochenplan les voit ici aussi (même droit, « ansicht.plan »). */
export const namenDarf = (profil) => { try { return hatRecht("ansicht.plan", profil) === true; } catch { return false; } };
