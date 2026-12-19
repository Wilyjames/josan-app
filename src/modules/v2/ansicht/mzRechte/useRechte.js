// ============================================================
//  V2 · ANSICHT · mzRechte/useRechte.js (compte 2, I161g, 19.12.2026) — le hook pour « Heute zuerst » (HeuteZuerst.jsx, lot audit 10.4) :
//  `useMitRechten(gw)` = `mitRechten(gw, useLeser())`. HeuteZuerst n'importe pas anschluss en direct (son en-tête l'exclut) ; il
//  passe par ce fichier (patch C1 docs/plan-1217/compte2/besoins/I161g/heute-zuerst/). Sans paie : react, la table des droits, sicht.js
//  (graphe mesuré par le banc src/__tests__/c2-i161g-1219). Clé fix:v2_mz_rechte_ungelesen_1219 AUS → `gw` rendu tel quel (même objet).
// ============================================================
import { useLeser } from "../../anschluss/leserHook.js";
import { mitRechten } from "./rechteUngelesen.js";

export function useMitRechten(gw) { return mitRechten(gw, useLeser()); }
