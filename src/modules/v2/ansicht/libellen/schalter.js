// V2-TERRAIN LOT 3b (plan 1217) — la clé des libellés §10.2 dans les écrans V1 : concept:v2_libellen_1218, livrée AUS.
// AUS : aucun écran ne change. Fiche : docs/schalter/concept-v2-libellen-1218.md. Lecteur pur de la carte.
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_LIBELLEN = "concept:v2_libellen_1218";
export const libellenAn = () => { try { return schalterAn(V2_LIBELLEN) === true; } catch { return false; } };
