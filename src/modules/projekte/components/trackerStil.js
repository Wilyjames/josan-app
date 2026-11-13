// ============================================================
//  T51 · LES FEUILLES DU NACHTRAG-TRACKER, POSÉES DANS <head> (train 37, 13.11).
//
//  UNE CHAÎNE POSÉE DANS <head>, PAS UN .css IMPORTÉ : `import "./tracker.css"`
//  dans le morceau ProjekteBereich (qui n'avait pas de feuille) créait un fichier
//  de plus sous dist/assets (ProjekteBereich-*.css), et la coque borne ses assets
//  (MAX_ASSETS 140, k4-asset-grenze). Même motif que smart/zieleStil.js.
//  Les deux feuilles restent les SOURCES (tracker.css, trackerLoseVergleich.css),
//  lues telles quelles (`?inline` : Vite les rend en chaîne, sans fichier).
//  Posée une fois, au chargement du premier écran Tracker, comme Vite le faisait.
// ============================================================
import TRACKER_CSS from "./tracker.css?inline";
import TRACKER_LOSE_VERGLEICH_CSS from "./trackerLoseVergleich.css?inline";

const FEUILLES = { "t51-tracker": TRACKER_CSS, "t51-tracker-lose-vergleich": TRACKER_LOSE_VERGLEICH_CSS };

/** Pose la feuille `id` une fois. `false` : pas de document, ou déjà posée. */
export function trackerStilEinsetzen(id = "t51-tracker", doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || !doc.createElement || !FEUILLES[id]) return false;
  if (doc.getElementById && doc.getElementById(id)) return false;
  const st = doc.createElement("style");
  st.id = id;
  st.textContent = FEUILLES[id];
  doc.head.appendChild(st);
  return true;
}
