// K-LAGE (compte 3, 19.12) — la clé de la Lage complète par engagement (classement avec raison, chaîne des 7 maillons
// par Einsatz, volet « Was du entscheiden kannst ») : concept:v2_lage_komplett_1219, livrée AUS. AUS : rien (octet).
// Effective seulement dans la Lage complète (concept:v2_ecran_lage_1217 + concept:v2_ecran_lage_voll_1218).
// Fiche : docs/schalter/concept-v2-lage-komplett-1219.md. Lecteur pur de la carte.
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_LAGE_KOMPLETT_SCHALTER = "concept:v2_lage_komplett_1219";
export const lageKomplettAn = () => { try { return schalterAn(V2_LAGE_KOMPLETT_SCHALTER) === true; } catch { return false; } };
