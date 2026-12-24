// MA-3 · 24.12.2026 (F2) — ce que l'appareil garde encore, lu sans storage.js : l'écran de connexion n'en a pas besoin (clé ma:zwei_geraete_1224).
//  Aucun nom, aucun nombre, aucun contenu n'en sort. Règle et histoire : lib/gesendet1224.js.
import { statusWartende } from "../modules/antraege/statusWarteschlange.js";
import { wasWartet } from "./netzTraegtWieder.js";
import { zweiGeraeteAn } from "./nachsendenDoppelt1224.js";

export const ANMELDUNG_TEXT = "Auf diesem Gerät liegen noch nicht gesendete Eingaben. Sie gehen von selbst raus, sobald sich dieselbe Person wieder anmeldet.";
const lesen = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null") || {}; } catch { return {}; } };
export const belege = () => Object.values(lesen("v2:beleg-ausgang")).filter(Boolean);
/** Les listes « :warten: » (gestes) ; l'avis d'arrivée (chat:eingang) n'est pas une saisie de la personne. */
export const listen = () => { try { return wasWartet(localStorage).split("\n").filter((z) => z && !z.startsWith("josan:chat:eingang:") && !z.startsWith("josan:ma:status_wartet")); } catch { return []; } };
export function wartetVorAnmeldung() {
  try {
    if (!zweiGeraeteAn()) return false;
    const voll = (x) => !!x && typeof x === "object" && Object.keys(x).length > 0;
    const eigen = (o) => voll(o) && Object.values(o).some((x) => x && !x.geparkt);   // garé pour une décision : ne part pas « von selbst »
    return eigen(lesen("ausstand:schreiben")) || Object.values(lesen("ausstand:fremd")).some(eigen) || statusWartende().some((x) => !x.abgelehnt) || belege().some((x) => !x.refus) || listen().length > 0;
  } catch { return false; }
}
