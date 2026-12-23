// ============================================================
//  23.12.2026 · A5-MITTEILUNGEN — LES ONGLETS DE KOMMUNIKATION RESTENT, MÊME EN PLEIN ÉCRAN (R17 de RECETTE, INFO-STANDARD § 5).
//  Team s'ouvre seul en plein écran (décision du Chef, KommVollbild.jsx) et cachait aussi la bande des onglets : WhatsApp, Durchführung et
//  Abwesenheiten demandaient « Zurück » d'abord, donc trois clics. Le plein écran reste ; au bureau, la bande revient au-dessus de Team.
//  Clé `komm:reiter_sichtbar_1223`, éteinte : la bande se cache comme avant. Fiche : docs/schalter/komm-reiter-sichtbar-1223.md
// ============================================================
import "./kommReiter1223.css";
import { useLayoutEffect } from "react";
import { schalterAn } from "../../../lib/schalterKarte.js";

export const KOMM_REITER_SCHALTER = "komm:reiter_sichtbar_1223";
export const kommReiterAn = () => { try { return schalterAn(KOMM_REITER_SCHALTER) === true; } catch { return false; } };
const ATTR = "data-komm-reiter";
/** Pose la marque tant que Team est en plein écran ; la hauteur de Team se remesure sur la coque à jour. */
export function useKommReiter(voll) {
  const an = voll && kommReiterAn();
  useLayoutEffect(() => {
    if (!an) return undefined;
    document.documentElement.setAttribute(ATTR, "");
    return () => document.documentElement.removeAttribute(ATTR);
  }, [an]);
}
