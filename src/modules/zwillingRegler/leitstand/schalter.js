// ============================================================
//  Z1 · CORRECTIONS APRÈS L'AUDIT (13.12.2026) — les deux clés neuves de la fin du concept (ch. 11, 12, 14, 15).
//   · zwilling:leitstand_voll_1213 — le Leitstand complet, la chaîne complète (maillons 1, 6, 7), le Soll déduit, les
//     objectifs du ch. 11 chronométrés et mesurés, le Regler complet (comparaison, paramètres des maillons, autonomie).
//   · zwilling:fristen_wirken_1213 — les Fristen réglées agissent dans l'app (Abläufe, file de décisions) ; onglet Fristen.
//  Seul « an » allume ; toute erreur = AUS (l'écran d'hier, au caractère près).
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

export const LEITSTAND_SCHALTER = "zwilling:leitstand_voll_1213";
export const FRISTEN_SCHALTER = "zwilling:fristen_wirken_1213";
export const leitstandAn = () => { try { return schalterAn(LEITSTAND_SCHALTER) === true; } catch { return false; } };
export const fristenWirkenAn = () => { try { return schalterAn(FRISTEN_SCHALTER) === true; } catch { return false; } };
