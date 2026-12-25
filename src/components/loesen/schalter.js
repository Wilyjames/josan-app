// 25.12.2026 · DER ZWILLING LÖST auf den Seiten der App. Schalter : zwilling:loest_alles_1224 (vertrag.js#LOEST_SCHALTER). AUS : die Seiten von gestern.
import { schalterAn } from "../../lib/schalterKarte.js";
import { LOEST_SCHALTER } from "../../lib/zwilling/loesen/vertrag.js";

/** 25.12. · zwilling:dossier_1225 : unter den Knöpfen steht, was die Lösung bewirkt, bis wann sie geht und ob es geht. */
export const dossierAn = () => { try { return schalterAn("zwilling:dossier_1225") === true; } catch { return false; } };
let forciert = null;
export function loestAn() { if (forciert !== null) return forciert; try { return schalterAn(LOEST_SCHALTER) === true; } catch { return false; } }
/** Nur für Bänke : true / false erzwingt, null gibt die Karte zurück. */
export function loestSetzen(an) { forciert = an == null ? null : !!an; }
