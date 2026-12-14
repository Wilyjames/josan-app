// ============================================================
//  HF-TEXTE · AUTO-LN groupe 2 (14.12.2026) — ce que la « Kette der Stunde » d'hier (StundenKette) montrait et que le
//  Leitstand premium ne montre pas, puisque zwilling:leitstand_voll_1213 le monte à sa place (Lage.jsx:432) :
//  #15 feu 3 couleurs · #26 Soll LV par fonction · #30 sous-étapes LN · #54 source et fraîcheur de chaque Ist ·
//  #24 le goulot transmis aux listes des Abläufe · #48 le texte de l'effet de chaque action.
//  `concept:leitstand_kette_reste_1214` — AUS (absente, ≠ « an », carte illisible) : le Leitstand premium d'hier, à l'octet.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

export const KETTE_RESTE_SCHALTER = "concept:leitstand_kette_reste_1214";
export const ketteResteAn = () => { try { return schalterAn(KETTE_RESTE_SCHALTER) === true; } catch { return false; } };
