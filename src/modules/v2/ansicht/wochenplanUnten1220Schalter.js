// P-WOCHENPLAN-V2-UNTEN (n°122/123, 20.12.2026) — la clé et le repère du planning (wochenplanUnten1220.jsx ; fiche docs/schalter/fix-wochenplan-v2-unten-1220.md).
import { schalterAn } from "../../../lib/schalterKarte.js";

export const WOCHENPLAN_V2_UNTEN_SCHALTER = "fix:wochenplan_v2_unten_1220";
/** « an » strict ; absente, illisible ou autre valeur : AUS. */
export const wochenplanV2UntenAn = () => { try { return schalterAn(WOCHENPLAN_V2_UNTEN_SCHALTER) === true; } catch { return false; } };

const PLAN = '.dispo-plan[data-anker="plan"]';
/** La racine du planning : le premier frère suivant du repère qui est `.dispo-plan[data-anker="plan"]` (App.jsx l. 5724). */
export const planNach = (anker) => { for (let n = anker && anker.nextElementSibling; n; n = n.nextElementSibling) if (n.matches && n.matches(PLAN)) return n; return null; };
