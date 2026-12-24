// JOSAN HANDELN 12 (24.12.2026, ordre du Chef : chaque ordre se fait après le « Ja ») — Plan, Unterkunft, Fahrgemeinschaft, Fahrzeuge. Clé `josan:zwilling_eins_1223` ; appelé par handelnBuero.js seulement.
// Même forme que handelnBueroDritte.js : `lesen` prépare la carte et n'écrit rien ; la porte est celle de l'écran du module, qui juge le droit ; le retour est dans lib/assistent/widerruf1224/haus.js.
import { UK_GESTEN, UK_LESEN, ukTueren } from "./haus-unterkunft.js"; import { FG_GESTEN, FG_LESEN, fgTueren } from "./haus-fahrten.js"; import { PL_GESTEN, plTueren } from "./haus-plan.js";
import { PR_GESTEN, PR_LESEN } from "./haus-pruefung.js"; import { VS_GESTEN, VS_LESEN, vsTueren } from "./haus-versicherung.js"; import { ZP_GESTEN, zpTueren } from "../../zielPlan1224/wily.js";   // ZWILLING-SMART-4 24.12 : « Baustelle X, 12 Leute, KW 2 » (zwilling:ziel_drei_plaene_1224 ; AUS : les deux gestes ne passent jamais)

export const HAUS_GESTEN = Object.freeze([...UK_GESTEN, ...FG_GESTEN, ...PL_GESTEN, ...PR_GESTEN, ...VS_GESTEN, ...ZP_GESTEN]);
export const HAUS_LESEN = Object.freeze({ ...UK_LESEN, ...FG_LESEN, ...PR_LESEN, ...VS_LESEN });
/** tueren : celles de l'hôte (gehZu, sende …). */
export const hausTueren = (tueren) => ({ ...ukTueren(), ...fgTueren(), ...plTueren(tueren), ...vsTueren(), ...zpTueren() });
