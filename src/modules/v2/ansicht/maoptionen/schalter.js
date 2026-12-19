// ============================================================
//  C2-MA-OPTIONEN (compte 2, lot F15, 19.12) — la clé des deux options directes de la carte MA (concept 10.5, l. 804 ;
//  audit AUDIT-10-5-12 lot L4). concept:v2_ma_optionen_1219, livrée AUS. Lecteur pur de la carte (lib/schalterKarte.js) :
//  sans carte, carte illisible, toute autre valeur que « an » → éteinte, le relais rend `null` (rien monté, rien lu).
//  Fiche : docs/schalter/concept-v2-ma-optionen-1219.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_MA_OPTIONEN = "concept:v2_ma_optionen_1219";
export const maOptionenAn = () => { try { return schalterAn(V2_MA_OPTIONEN) === true; } catch { return false; } };
