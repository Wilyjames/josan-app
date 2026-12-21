// QUELLEN · LOT L1 (audit 10.2, 18.12) — la clé des détails de l'en-tête de la Lage : concept:v2_lage_kopf_details_1218,
// livrée AUS. AUS : rien n'est rendu (la Lage d'hier, à l'octet). Fiche : docs/schalter/concept-v2-lage-kopf-details-1218.md.
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_LAGE_KOPF_DETAILS_SCHALTER = "concept:v2_lage_kopf_details_1218";
export const lageKopfDetailsAn = () => { try { return schalterAn(V2_LAGE_KOPF_DETAILS_SCHALTER) === true; } catch { return false; } };
