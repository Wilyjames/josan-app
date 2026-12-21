// ============================================================
//  C2-LISTE-KARTE (compte 2, lot F32 ; concept 10.2 « Liste oder Karte ») — la clé de la bascule Liste ↔ Karte dans la
//  Lage V2 complète : concept:v2_liste_karte_1219, livrée AUS. Fiche : docs/schalter/concept-v2-liste-karte-1219.md.
//  Lecteur pur de la carte read_from.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_LISTE_KARTE = "concept:v2_liste_karte_1219";
export const listeKarteAn = () => { try { return schalterAn(V2_LISTE_KARTE) === true; } catch { return false; } };
