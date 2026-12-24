// JOSAN · PERSONAL (A6, 24.12.2026) — ce que handelnBuero.js prend : les gestes et leurs portes. Le retour : lib/assistent/widerruf1224/personal.js.
import { ABWESENHEIT_GESTEN, abwesenheitTueren } from "./personalAbwesenheit.js"; import { AKTE_GESTEN, akteTueren } from "./personalAkte.js";

export const PERSONAL_GESTEN = Object.freeze([...ABWESENHEIT_GESTEN, ...AKTE_GESTEN]);
export const personalTueren = () => ({ ...abwesenheitTueren(), ...akteTueren() });
