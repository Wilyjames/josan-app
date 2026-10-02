// ============================================================
//  Module `assistent` — S8 · 01.10.2026 (Wortlaut 268, 274 ; décision 56).
//
//  L'écran seulement : le Faktenraum, la formulation et le geste vivent dans
//  `src/lib/assistent/` (purs, lisibles par un banc sans DOM). Les deux hôtes
//  (Wochenplan de la Disposition, Mappe du Mitarbeiter) reçoivent leurs lignes
//  par le rapport de la mission : `src/legacy/App.jsx` n'est pas touché ici.
// ============================================================
export { default as AssistentFrage } from "./components/AssistentFrage.jsx";
// LOT F et LOT M (02.10.2026, clause 340) : la liste des travaux et le retour
// sous une reponse. Les deux panneaux n ecrivent rien : l hote tient le
// stockage de l appareil et les portes de la maison.
export { default as AuftraegeListe } from "./components/AuftraegeListe.jsx";
export { default as RueckmeldungLeiste } from "./components/RueckmeldungLeiste.jsx";
export { ASSISTENT_ANKER, ASSISTENT_GESTE_ANKER } from "./anker.js";
