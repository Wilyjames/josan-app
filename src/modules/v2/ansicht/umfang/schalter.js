// QUELLEN · LOT H, version VUE (§10.2, 18.12) — le choix « Umfang: alle Baustellen / diese Baustellen » de la Lage, mémorisé par
// profil : concept:v2_lage_umfang_1218, livrée AUS. AUS : rien (octet). Fiche : docs/schalter/concept-v2-lage-umfang-1218.md.
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_LAGE_UMFANG_SCHALTER = "concept:v2_lage_umfang_1218";
export const lageUmfangAn = () => { try { return schalterAn(V2_LAGE_UMFANG_SCHALTER) === true; } catch { return false; } };
