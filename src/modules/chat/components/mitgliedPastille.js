// MA v22 · t-2 — les règles pures de la pastille du membre (initiales + couleur stable tirée du nom).
// Hors du .jsx : react-refresh/only-export-components exige qu'un fichier de composant n'exporte que des composants.
export const PASTILLE_PALETTE = ["#5b6bd6", "#00897b", "#9c4fb0", "#3d7a9c", "#8d6e63", "#1B324E", "#7b5cd6", "#a36a1f"];

import { erstesZeichen } from "../zeichen.js"; export function pastilleInitialen(name) {
  const s = String(name || "").trim().split(/\s+/).filter(Boolean).map(erstesZeichen).slice(0, 2).join("").toUpperCase();
  return s || "?";
}

export function pastilleFarbe(name) {
  let h = 0;
  for (const ch of String(name || "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PASTILLE_PALETTE[h % PASTILLE_PALETTE.length];
}
