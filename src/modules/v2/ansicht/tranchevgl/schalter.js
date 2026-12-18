// QUELLEN · K4 (audit B AUDIT-17.md, 17.2 ⑤, 18.12) — la clé du bloc « Erste Tranche » dans le Vergleich :
// concept:v2_vergleich_tranche_1218, livrée AUS. AUS : rien (octet). Fiche : docs/schalter/concept-v2-vergleich-tranche-1218.md.
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_VERGLEICH_TRANCHE_SCHALTER = "concept:v2_vergleich_tranche_1218";
export const vergleichTrancheAn = () => { try { return schalterAn(V2_VERGLEICH_TRANCHE_SCHALTER) === true; } catch { return false; } };
