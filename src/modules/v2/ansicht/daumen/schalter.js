// ============================================================
//  I154p · fix:v2_daumen_ziel_1219 (19.12.2026) — la clé des cibles « au doigt » de TOUS les écrans V2 (RACCORD C1 08:4xZ,
//  banc c2-zugang-1219-chromium : 8/22 rouges, cibles < 2.75rem au téléphone 390). AUS par défaut : carte absente, illisible
//  ou toute autre valeur que « an » → éteinte. Fiche : docs/schalter/fix-v2-daumen-ziel-1219.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const DAUMEN_ZIEL_SCHALTER = "fix:v2_daumen_ziel_1219";
/** Vrai seulement si la clé est « an ». */
export const daumenZielAn = (karte = schalterAn) => { try { return karte(DAUMEN_ZIEL_SCHALTER) === true; } catch { return false; } };
