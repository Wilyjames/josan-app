// ============================================================
//  V2-MZ · Lot C (plan 1217) — la clé de « Warum? » (concept 5.2), du lien de dossier et du retour (concept 10.1).
//  concept:v2_warum_1218, livrée AUS. Lecteur pur de la carte (lib/schalterKarte.js). AUS (absente, illisible, toute
//  valeur ≠ « an ») : `warumDazu` rend null — le bloc de verdict est identique à l'octet.
//  Fiche : docs/schalter/concept-v2-warum-1218.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_WARUM = "concept:v2_warum_1218";
export const warumAn = () => { try { return schalterAn(V2_WARUM) === true; } catch { return false; } };
