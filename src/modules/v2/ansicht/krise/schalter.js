// V2-TERRAIN LOT 4 (plan 1217, Lot D-1) — la crise complète (écran 16:40, chronologie, épreuve de résistance) :
// concept:v2_krise_voll_1218, livrée AUS. AUS : l'écran Krise d'aujourd'hui, à l'octet. Lecteur pur de la carte.
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_KRISE_VOLL = "concept:v2_krise_voll_1218";
export const kriseVollAn = () => { try { return schalterAn(V2_KRISE_VOLL) === true; } catch { return false; } };
