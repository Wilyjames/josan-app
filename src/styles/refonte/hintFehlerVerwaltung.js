// M9 (29.11.2026) — LE MESSAGE D'ERREUR (.hint.rot) RESTE UN MESSAGE D'ERREUR DANS TROIS CARTES DE LA REFONTE (Verwaltung, Personal).
// Feuille sœur de hintFehler.js (racines Material/Kraftstoff), branchée EN FIN de REFONTE_CSS (index.js:57, juste avant le bloc tactile REFONTE_TELEFON_ZIEL_CSS, qui doit rester le dernier). Même règle :
// les déclarations d'erreur de la maison, styles.js:5321-5322, EXACTEMENT (clair et sombre), sous chaque racine qui les
// écrasait, avec une spécificité STRICTEMENT supérieure à la règle fautive :
//   ① System-Health   verwaltung.js:162  `fieldset.diagnose .sec-b .hint:not(.orange)` (0,4,1), note pointillée :
//                     DiagnoseView.jsx:1131 « ⚠ … » (diagnose.werksreset.nicht-gelesen) en gris pointillé, clair et sombre.
//   ② Mein Konto      verwaltung.js:174  `.rf-verwaltung-konto .sec-b .hint` (0,3,0), fond papier + gris :
//                     App.jsx:18005 {kNameHinweis} (konto.name-leer) perdait fond et couleur (barre et graisse restaient).
//   ③ Medizinisch     personal.js:24 `.rf-personal-root .sec-b>.hint:not(.orange)` (0,4,0, cadre --bd-soft) et
//                     personal.js:130 `.rf-personal-med .sec-b>.hint:not(.orange)` (0,4,0, cadre 1px dashed) :
//                     l'erreur du Verbandbuch (Verbandbuch.jsx:38, désormais `hint rot`) en note pointillée.
// Seul ajout aux déclarations de styles.js : `border:0` avant la barre gauche là où la règle fautive pose un cadre (① et ③) ;
// ② n'en pose pas, il n'en reçoit pas. Géométrie de la refonte gardée (rayon, padding, taille, max-width). Les notes
// (.hint seule, .hint.orange) ne sont pas visées. Exclu : .co-finanzen (controlling.js:52) — l'écran Finanzen affiche du Lohn.
import { C } from "../tokens.js";

const MIT_RAHMEN = [
  ".shell fieldset.diagnose .sec-b",   // + .hint.rot = (0,5,1) > (0,4,1) de verwaltung.js:162 ; sombre (0,6,1)
  ".shell .rf-personal-med .sec-b",    // + .hint.rot = (0,5,0) > (0,4,0) de personal.js:24 et :130 ; sombre (0,6,0)
];
const OHNE_RAHMEN = [
  ".shell .rf-verwaltung-konto .sec-b", // + .hint.rot = (0,5,0) > (0,3,0) de verwaltung.js:174 ; sombre (0,6,0)
];
export const RACINES_VERWALTUNG = [...MIT_RAHMEN, ...OHNE_RAHMEN];

export const REFONTE_HINT_FEHLER_VERWALTUNG_CSS = `
/* ---- REFONTE · .hint.rot sous System-Health, Mein Konto et Medizinisch : l'erreur de styles.js:5321-5322, pas la note ---- */
${MIT_RAHMEN.map((r) => `${r} .hint.rot`).join(",")}{border:0;background:${C.redSoft};color:${C.red};border-left:3px solid ${C.red};font-weight:600}
${OHNE_RAHMEN.map((r) => `${r} .hint.rot`).join(",")}{background:${C.redSoft};color:${C.red};border-left:3px solid ${C.red};font-weight:600}
${RACINES_VERWALTUNG.map((r) => `[data-theme=dark] ${r} .hint.rot`).join(",")}{background:#2E1616;color:#E39A96;border-left-color:#E39A96}
`;
