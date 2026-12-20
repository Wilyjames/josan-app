// M9 (29.11.2026) — LE MESSAGE D'ERREUR (.hint.rot) RESTE UN MESSAGE D'ERREUR DANS LES RACINES DE material.js.
// La note de la refonte, material.js:131 (`R .hint{background:transparent;border:1px dashed …;color:var(--rfm-leise)}`,
// 0,3,0 sous chaque racine), écrasait la variante d'erreur de la maison, styles.js:5321-5322 (`.hint.rot`, 0,2,0 ;
// sombre 0,3,0 mais posé AVANT la refonte) : sous .shell .mat-mod, .shell .mat-verf et .shell .rf-kraft, « … ist Pflicht »
// s'affichait en gris pointillé, comme une note (mesuré : rgb(95,102,114) sur transparent, cadre 1px dashed ; hors
// racine : rgb(142,42,42) sur rgb(245,229,227), barre gauche 3px solid).
// Ici : les déclarations d'erreur de styles.js:5321-5322, EXACTEMENT (mêmes valeurs, clair et sombre), sous chaque racine,
// en 0,4,0 (clair) et 0,5,0 (sombre) — plus le seul ajout nécessaire, `border:0` avant la barre gauche : il retire le
// cadre pointillé de material.js:131, que la .hint de la maison n'a jamais eu (styles.js:160, aucune bordure) et que
// .hint.rot n'avait donc pas à effacer. Géométrie de la refonte gardée (rayon, padding, taille de texte). Les notes
// (.hint seule, .hint.orange de material.js:132, .hint.kf-lbl-zusatz …) ne sont pas visées : elles gardent leur rendu.
import { C } from "../tokens.js";

const RACINES = [".shell .mat-mod", ".shell .mat-verf", ".shell .rf-kraft"];   // les racines de material.js:19, à l'identique (M9 29.11 : hier « :20 », relecture bq9q)

export const REFONTE_HINT_FEHLER_CSS = `
/* ---- REFONTE · .hint.rot sous les racines Material / Kraftstoff : l'erreur de styles.js:5321-5322, pas la note ---- */
${RACINES.map((r) => `${r} .hint.rot`).join(",")}{border:0;background:${C.redSoft};color:${C.red};border-left:3px solid ${C.red};font-weight:600}
${RACINES.map((r) => `[data-theme=dark] ${r} .hint.rot`).join(",")}{background:#2E1616;color:#E39A96;border-left-color:#E39A96}
`;
