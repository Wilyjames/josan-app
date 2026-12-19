// QUELLEN · LOT L2 (audit 10.2, 18.12) — la clé des gestes « Ursache prüfen » / « Optionen vergleichen » de l'en-tête de la
// Lage : concept:v2_lage_gesten_1218, livrée AUS. AUS : rien (octet). Fiche : docs/schalter/concept-v2-lage-gesten-1218.md.
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_LAGE_GESTEN_SCHALTER = "concept:v2_lage_gesten_1218";
export const lageGestenAn = () => { try { return schalterAn(V2_LAGE_GESTEN_SCHALTER) === true; } catch { return false; } };
