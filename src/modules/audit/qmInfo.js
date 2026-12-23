// A2-TERRAIN · 23.12.2026 — la clé du nouvel écran du Quality Manager, livrée AUS (fiche docs/schalter/qm-lage-zuerst-1223.md).
// Le calcul est dans qmLeitwerk.js (le même que la ville), l'écran dans components/QmTafel.jsx.
import { schalterAn } from "../../data/backendFlag.js";

export const QM_INFO_SCHALTER = "qm:lage_zuerst_1223";
export function qmInfoAn() { try { return schalterAn(QM_INFO_SCHALTER) === true; } catch { return false; } }
