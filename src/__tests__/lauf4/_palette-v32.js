// ------------------------------------------------------------
//  PALETTE CANVAS V32 — validée par Wilfrid le 05.11.2026
//  (« uniquement ce que j'ai validé » ; refonte/canvas-v32 @ c32f2cf6).
//
//  Les jetons C de src/styles/tokens.js ont été alignés sur la palette du
//  canvas : bleu nuit, or, ivoire. Les bancs « avant / après » ancrés à un
//  commit d'avant cette date voient donc changer des couleurs qu'ils
//  croyaient immobiles. Cette table dit EXACTEMENT quel remplacement est
//  validé : une couleur d'avant qui devient sa sœur du canvas n'a pas
//  « bougé » au sens du banc. Toute autre différence reste un changement.
// ------------------------------------------------------------
export const PALETTE_V32 = Object.freeze({
  "#0C1826": "#1B2537", "#13233A": "#243049", "#1B324E": "#2F3C57",
  "#1A2738": "#1C2027", "#B0893C": "#C9A44C", "#F4EBD6": "#F8EFD8",
  "#8F7434": "#8A6A1F", "#FAF8F4": "#F6F4EE", "#EAE5DB": "#E6E1D6",
  "#F1ECE2": "#EEEAE1", "#5F656F": "#5F6672", "#376E44": "#2A6B45",
  "#EAF2EB": "#E6F1EA", "#A2332F": "#8E2A2A", "#F7E9E7": "#F5E5E3",
  "#8A5119": "#7A5A12", "#F8EFE3": "#F8EFD8", "#3C6598": "#2E5C8A",
});

/** La couleur d'avant, portée dans la palette validée (inchangée si elle n'y figure pas). */
export function nachPalette(wert) {
  if (typeof wert !== "string") return wert;
  return wert.replace(/#[0-9A-Fa-f]{6}\b/g, (h) => PALETTE_V32[h.toUpperCase()] || h);
}

/** Vrai si a (d'avant) et b (d'après) sont la même couleur une fois la palette validée appliquée.
 *
 *  06.11.2026 — SYMÉTRIQUE. La palette n'était portée que du côté d'avant :
 *  une valeur INCHANGÉE écrite dans l'ancienne palette (« #0C1826 » des deux
 *  côtés) devenait « #1B2537 » contre « #0C1826 », donc « changée » — un faux
 *  CORRIGE pour toute règle restée immobile qui garde une ancienne couleur
 *  (#B0893C, #1A2738… vivent encore dans la feuille). Les deux côtés sont donc
 *  portés dans la palette avant d'être comparés. Aucune sœur validée n'est
 *  elle-même une couleur d'avant, donc porter une valeur déjà neuve la laisse
 *  telle quelle. */
export function gleichNachPalette(a, b) {
  return String(nachPalette(a)).toUpperCase() === String(nachPalette(b)).toUpperCase();
}
