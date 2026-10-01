// ============================================================
//  Module `assistent` — S8 · 01.10.2026 (Wortlaut 268, 274 ; décision 56).
//
//  L'écran seulement : le Faktenraum, la formulation et le geste vivent dans
//  `src/lib/assistent/` (purs, lisibles par un banc sans DOM). Les deux hôtes
//  (Wochenplan de la Disposition, Mappe du Mitarbeiter) reçoivent leurs lignes
//  par le rapport de la mission : `src/legacy/App.jsx` n'est pas touché ici.
// ============================================================
export { default as AssistentFrage } from "./components/AssistentFrage.jsx";
export { ASSISTENT_ANKER, ASSISTENT_GESTE_ANKER } from "./anker.js";
