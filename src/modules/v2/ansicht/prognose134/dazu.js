// ============================================================
//  V2 · ANSICHT · prognose134/dazu.js (V2-RACCORD, I166b, 19.12.2026) — ce que l'écran Zeit ajoute pour le §13.4 réel, hors
//  du fichier d'écran (règle react-refresh : un .jsx n'exporte que des composants). Clé concept:v2_prognose_echt_1219 ET
//  concept:v2_echte_daten_1217 « an » → l'hôte PrognoseEchtHost ; sinon (ou erreur) null : aucun hook, aucune requête.
// ============================================================
import { createElement } from "react";
import { prognoseEchtAn } from "./prognoseEcht.js";
import { PrognoseEchtHost } from "./PrognoseEchtHost.jsx";

export function prognoseEchtDazu({ an = prognoseEchtAn } = {}) {
  try { return an() === true ? createElement(PrognoseEchtHost) : null; } catch { return null; }
}
