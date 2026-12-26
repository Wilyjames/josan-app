// JOSAN · PERSONAL (A6, 24.12.2026) — ce que handelnBuero.js prend : les gestes et leurs portes. Le retour : lib/assistent/widerruf1224/personal.js.
import { ABWESENHEIT_GESTEN, abwesenheitTueren } from "./personalAbwesenheit.js"; import { AKTE_GESTEN, akteTueren } from "./personalAkte.js"; import { ANTRAG_GESTEN, antragTueren } from "./personalAntrag.js"; import { PAPIER_GESTEN, papierTueren } from "./personalPapier.js"; import { MEHR_GESTEN, MEHR_VOR, mehrPersonalTueren } from "./personalMehr1224.js";

/** Nachfragen d'abord : « Gib den Urlaub von … zurück » n'est pas « Gib … Urlaub ». */
import { LISTE_GESTEN } from "./listeGruppe1226.js"; import { KRANK_ENDE_GESTEN, krankEndeTueren } from "./krankEnde1225.js";
export const PERSONAL_GESTEN = Object.freeze([...LISTE_GESTEN, ...KRANK_ENDE_GESTEN, ...ANTRAG_GESTEN.slice(0, 1), ...MEHR_GESTEN, ...PAPIER_GESTEN, ...ABWESENHEIT_GESTEN, ...ANTRAG_GESTEN.slice(1), ...AKTE_GESTEN]);
export const PERSONAL_VOR = MEHR_VOR;
export const personalTueren = () => ({ ...krankEndeTueren(), ...abwesenheitTueren(), ...antragTueren(), ...papierTueren(), ...akteTueren(), ...mehrPersonalTueren() });
