// ============================================================
//  fix:v2_szenarien_knopf_stil_1220 (C3, ordre n°116) — Szenarien en copie verrouillée : les deux questions réelles
//  (« Wer fehlt im Büro? », « Einstellen oder schulen … », .v2z-fragen button) gardaient le style du navigateur, parce que
//  V2Szenarien ne posait que V2Stil, et pas V2Z_CSS (posé seulement par V2Steuerung, onglet « Ziele »).
//  AN : V2Szenarien pose aussi V2Z_CSS dans ce cas. AUS (absente, illisible, ≠ « an ») : rien de plus, octet identique.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const FIX_SZENARIEN_KNOPF_STIL_1220 = "fix:v2_szenarien_knopf_stil_1220";
export const szenarienKnopfStilAn = () => { try { return schalterAn(FIX_SZENARIEN_KNOPF_STIL_1220) === true; } catch { return false; } };
