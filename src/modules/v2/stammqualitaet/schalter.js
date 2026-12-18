// ============================================================
//  V2 · STAMMQUALITÄT (lot F14) — la clé de la liste « vom Büro zu erfassen ». Livrée AUS (absente).
//  Sans carte, carte illisible, toute valeur autre que « an » : éteinte → le composant rend null, rien n'est calculé.
//  Fiche : docs/schalter/concept-v2-stammqualitaet-1219.md. Lecteur pur de la carte.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_STAMMQUALITAET = "concept:v2_stammqualitaet_1219";
export const stammQualitaetAn = () => { try { return schalterAn(V2_STAMMQUALITAET) === true; } catch { return false; } };
