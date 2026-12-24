// ============================================================
//  START-APP-TEILE 24.12.2026 — LES DEUX CLÉS DU JUMEAU, SANS LE CATALOGUE (sorties telles quelles de katalogTor.js, qui les redonne).
//  Un écran du démarrage (tagesbericht/ruhigeSignale1223.jsx) ne demandait que « la clé est-elle allumée ? » et faisait entrer
//  ablaeufeV2_1216.gen.json (1,3 Mo) dans la première ouverture du bureau.
// ============================================================
import { schalterAn } from "../schalterKarte.js";
import { SIGNALE_V2_SCHALTER } from "../../modules/signale1216/signalPlan.js";

export const JUMEAU_SCHALTER = "concept:jumeau_ablaeufe_1216";

/** `an` : une porte `(clé) => bool` (défaut : schalterAn de la carte read_from) ou une carte `{ clé: "an" }`. */
function leser(an) {
  if (typeof an === "function") return an;
  if (an && typeof an === "object") return (k) => an[k] === "an";
  return schalterAn;
}

/** La clé du jumeau. Seule la valeur exacte « an » allume ; toute erreur = AUS. */
export function jumeauAn(an = schalterAn) {
  try { return leser(an)(JUMEAU_SCHALTER) === true; } catch { return false; }
}
/** Les signaux SIGNALE dans le jumeau : les deux clés « an » (concept:jumeau_ablaeufe_1216 ET concept:signale_v2_1216). */
export function jumeauSignaleAn(an = schalterAn) {
  try { return jumeauAn(an) && leser(an)(SIGNALE_V2_SCHALTER) === true; } catch { return false; }
}
