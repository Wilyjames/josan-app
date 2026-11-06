// ============================================================
//  Module `ketten` — l'écran « Ersatz vorbereiten », et rien d'autre.
//
//  01.10.2026, mission S3. La définition, l'état et les verdicts vivent dans
//  `src/lib/ketten/` (purs, lisibles par un banc sans DOM) ; l'exécution vit
//  dans `src/lib/ketten/repository.js`, devant les portes de la maison. Ce
//  module ne porte que l'écran, ses ancres et ses mots.
//
//  UN SEUL ÉCRAN NEUF, et c'est la PRÉVISUALISATION de la chaîne : le §10 en
//  fait la condition du oui (« Avant le “oui”, le profil voit les étapes, les
//  effets, les autorisations nécessaires et les actions irréversibles »). Son
//  hôte est le Wochenplan ou l'Antrag d'absence ; les lignes que `App.jsx` doit
//  recevoir sont dans le rapport de la mission, mesurées, avant et après.
// ============================================================
export { default as ErsatzVorbereiten } from "./components/ErsatzVorbereiten.jsx";
export { KETTEN_ANKER, KETTEN_SCHRITT_ANKER, KETTEN_KANDIDAT_ANKER } from "./anker.js";
export {
  SCHRITT_WORT, WIRKUNG_WORT, UNUMKEHRBAR_WORT, STAND_WORT, STAND_FARBE,
  SICHTBAR_WORT, SICHTBAR_FARBE, VERFUEGBAR_WORT, VERFUEGBAR_FARBE,
  QUELLE_WORT, QUELLE_UNGELESEN, SCHIRM_WORT, STEUER_WORT,
} from "./wortlaut.js";
