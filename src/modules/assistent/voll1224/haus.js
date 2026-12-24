// JOSAN HANDELN 12 (24.12.2026, ordre du Chef : chaque ordre se fait après le « Ja ») — Plan, Unterkunft, Fahrgemeinschaft, Fahrzeuge. Clé `josan:zwilling_eins_1223` ; appelé par handelnBuero.js seulement.
// Même forme que handelnBueroDritte.js : `lesen` prépare la carte et n'écrit rien ; la porte est celle de l'écran du module, qui juge le droit ; le retour est dans lib/assistent/widerruf1224/haus.js.
import { UK_GESTEN, UK_LESEN, ukTueren } from "./haus-unterkunft.js"; import { FG_GESTEN, FG_LESEN, fgTueren } from "./haus-fahrten.js"; import { PL_GESTEN, plTueren } from "./haus-plan.js";
import { PR_GESTEN, PR_LESEN } from "./haus-pruefung.js"; import { A5_HAUS_GESTEN, a5HausTueren } from "./haus-a5.js"; import { A5B_HAUS_GESTEN, a5bHausTueren } from "./haus-a5b.js"; import { A5C_HAUS_GESTEN, a5cHausTueren } from "./haus-a5c.js"; import { A5D_HAUS_GESTEN, a5dHausTueren } from "./haus-a5d.js"; import { VS_GESTEN, VS_LESEN, vsTueren } from "./haus-versicherung.js"; import { ZP_GESTEN, zpTueren } from "../../zielPlan1224/wily.js";   // ZWILLING-SMART-4 24.12 : « Baustelle X, 12 Leute, KW 2 » (zwilling:ziel_drei_plaene_1224 ; AUS : les deux gestes ne passent jamais)

/** « Fordere die fehlenden Angaben an », dit par le profil Unterkunft sans nommer la maison : le même geste que uk_pruefen (A5, 24.12.). */
const UK_ANGABEN = { ...PR_GESTEN.find((g) => g.id === "uk_pruefen"), re: /^(?:bitte\s+)?(?:fordere?|hol\S*|besorg\S*|kläre?)\s.*\b(?:fehlende\p{L}*|offene\p{L}*)\s+(?:angaben|daten)\b/iu, passt: (s, w, k) => !/\?\s*$/u.test(s) && !!k && k.drole === "unterkunft" };
export const HAUS_GESTEN = Object.freeze([...A5D_HAUS_GESTEN, ...A5C_HAUS_GESTEN, ...A5B_HAUS_GESTEN, ...A5_HAUS_GESTEN, UK_ANGABEN, ...UK_GESTEN, ...FG_GESTEN, ...PL_GESTEN, ...PR_GESTEN, ...VS_GESTEN, ...ZP_GESTEN]);
export const HAUS_LESEN = Object.freeze({ ...UK_LESEN, ...FG_LESEN, ...PR_LESEN, ...VS_LESEN });
/** tueren : celles de l'hôte (gehZu, sende …). */
export const hausTueren = (tueren) => ({ ...ukTueren(), ...a5HausTueren(), ...a5bHausTueren(), ...a5cHausTueren(), ...a5dHausTueren(), ...fgTueren(), ...plTueren(tueren), ...vsTueren(), ...zpTueren() });
