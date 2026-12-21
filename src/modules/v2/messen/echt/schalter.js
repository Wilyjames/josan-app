// K-MESSEN-ECHT (compte 3, 19.12) — la clé des LECTEURS RÉELS des indicateurs §18.6 dans l'écran Nutzen :
// concept:v2_messen_echt_1219, livrée AUS. AUS : l'écran Nutzen reçoit l'élément d'hier, tel quel (octet).
// Fiche : docs/schalter/concept-v2-messen-echt-1219.md. Lecteur pur de la carte.
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_MESSEN_ECHT_SCHALTER = "concept:v2_messen_echt_1219";
export const messenEchtAn = () => { try { return schalterAn(V2_MESSEN_ECHT_SCHALTER) === true; } catch { return false; } };
